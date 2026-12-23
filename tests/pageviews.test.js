const assert = require('node:assert/strict');
const test = require('node:test');

// Exercise the installed Waline client while intercepting its HTTP requests.
async function render(t, { detail = false, update = false, counters = [], offline = false }) {
  const requests = [];
  const location = new URL('https://blog.example/en/posts/test/?ref=home');
  let refresh;
  const document = {
    currentScript: {
      dataset: { walineServer: 'https://waline.example' },
      hasAttribute: (name) => update && name === 'data-update',
    },
    querySelector(selector) {
      if (selector === '#hs-content[itemprop="articleBody"]') return detail;
      if (selector === '#posts-container, #timeline-container') return !detail;
      return counters[0];
    },
    querySelectorAll(selector) {
      if (selector === '.page-info-pageview-count') return counters;
      if (selector.includes(':not(')) return counters.filter((c) => !c.dataset.requested);
      return counters.filter((c) => c.dataset.requested === 'pending');
    },
  };
  class MutationObserver {
    constructor(callback) { refresh = callback; }
    observe() {}
  }
  Object.assign(globalThis, { location, document, window: { location }, MutationObserver });
  t.after(() => {
    for (const key of ['location', 'document', 'window', 'MutationObserver']) delete globalThis[key];
  });
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const query = new URL(url).searchParams;
    const body = options.body && JSON.parse(options.body);
    const paths = body ? [body.path] : query.get('path').split(',');
    requests.push({ method: options.method || 'GET', paths, action: body?.action });
    if (offline) throw new TypeError('Failed to fetch');
    return Response.json({ data: paths.map(() => ({ time: 42 })) });
  });
  await import(`../assets/js/waline/pageviews.mjs?${t.name}`);
  await new Promise(setImmediate);
  return { requests, refresh };
}

test('list batches are read-only and infinite scroll fetches only new rows', async (t) => {
  const counters = Array.from({ length: 21 }, (_, i) => ({ dataset: { path: '/posts/' + i + '/' } }));
  const { requests, refresh } = await render(t, { counters });
  refresh();
  counters.push({ dataset: { path: '/en/posts/last/' } });
  refresh();
  assert.deepEqual(requests.map((r) => r.paths.length), [20, 1, 1]);
  assert.ok(requests.every((r) => r.method === 'GET'));
  assert.deepEqual(requests.at(-1).paths, ['/en/posts/last/']);
});

test('a production detail increments once even if its counter is hidden', async (t) => {
  const { requests } = await render(t, { detail: true, update: true });
  assert.deepEqual(requests, [{ method: 'POST', paths: ['/en/posts/test/'], action: 'inc' }]);
});

test('a development preview reads the current path without incrementing it', async (t) => {
  const { requests } = await render(t, { detail: true, counters: [{ dataset: {} }] });
  assert.deepEqual(requests, [{ method: 'GET', paths: ['/en/posts/test/'], action: undefined }]);
});

test('a failed increment leaves the counter empty and is not retried', async (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  const counter = { textContent: '' };
  const { requests } = await render(t, { detail: true, update: true, counters: [counter], offline: true });
  assert.equal(requests.length, 1);
  assert.equal(counter.textContent, '');
  assert.equal(warn.mock.callCount(), 1);
});
