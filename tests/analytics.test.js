const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const script = readFileSync(require.resolve('../assets/js/analytics.js'), 'utf8');

function setup(dataset, ready = true) {
  const hits = [];
  const provider = new EventTarget();
  const document = new EventTarget();
  const window = {};
  const location = new URL('https://blog.example/posts/one/?from=test');
  document.currentScript = { dataset };
  document.querySelector = () => provider;
  function load() {
    window.goatcounter = { count: (hit) => hits.push({ ...hit }) };
    provider.dispatchEvent(new Event('load'));
  }
  if (ready) load();
  runInNewContext(script, { window, document, location });
  return {
    hits,
    load,
    read: (detail) => document.dispatchEvent(new CustomEvent('seven:read', { detail })),
    click(postSource, href, button = 0, inBody = false) {
      const link = new URL(href, location);
      link.dataset = { postSource };
      link.closest = (selector) => inBody && selector === '#hs-content';
      document.closest = (selector) => selector === 'a[href]' && link;
      const event = new Event(button ? 'auxclick' : 'click');
      event.button = button;
      document.dispatchEvent(event);
    },
  };
}

test('post sources use only the destination path and count repeat clicks', () => {
  const page = setup({ trackPost: '', trackSearch: '' });
  for (const source of ['home', 'list', 'archive', 'search']) {
    page.click(source, '/en/posts/test/?token=x#heading');
    page.click(source, '/en/posts/test/', 1);
    page.click(source, '/en/posts/test/', 2);
    const hit = { path: `post-open|${source}|/en/posts/test/`, event: true, no_session: true };
    assert.deepEqual(page.hits.splice(0), [hit, hit]);
  }
});

test('external tracking ignores same-origin links, unrelated UI and non-web protocols', () => {
  const page = setup({ trackExternal: '' });
  page.click(null, 'https://outside.example/docs/');
  for (const href of ['#link', '/same', 'mailto:a@example.org', 'https://outside.example/docs/?key=123#intro']) {
    page.click(null, href, 0, true);
  }
  assert.deepEqual(page.hits, [
    { path: 'external-link|/posts/one/|outside.example/docs/', event: true, no_session: true },
  ]);
});

test('search and post click switches are independent of reading events', () => {
  const page = setup({ trackSearch: '' });
  page.read(50);
  page.click('list', '/posts/two/');
  page.click('', '/excluded/');
  page.click('search', '/posts/two/');
  assert.deepEqual(page.hits.map((hit) => hit.path), ['post-open|search|/posts/two/']);
});

test('early milestones are delivered once when the asynchronous provider loads', () => {
  const page = setup({ minProgress: '45' }, false);
  page.read(45);
  assert.deepEqual(page.hits, []);
  page.load();
  page.load();
  assert.deepEqual(page.hits, [{ path: 'read-45|/posts/one/', event: true, no_session: false }]);
});
