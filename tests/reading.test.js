const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const toc = readFileSync(require.resolve('../assets/js/toc.js'), 'utf8');
const defaults = { minDuration: '30', minProgress: '50', finishProgress: '90' };

// Exercise the real progress bar and timer with a controlled viewport and clock.
function article(dataset = defaults, hidden = false) {
  const events = [];
  const document = new EventTarget();
  const window = new EventTarget();
  const progress = { style: {} };
  const box = { top: 0, height: 2000, get bottom() { return this.top + this.height; } };
  const content = { getBoundingClientRect: () => box, closest: () => null };
  document.hidden = hidden;
  document.getElementById = () => content;
  document.querySelector = (selector) => ({
    '.reader-progress': progress,
    'script[data-min-progress]': dataset && { dataset },
  })[selector];
  document.addEventListener('seven:read', ({ detail }) => events.push(detail));
  window.innerHeight = 1000;
  window.matchMedia = () => ({ matches: true });
  let now = 0;
  let frame;
  let timer;
  runInNewContext(toc, {
    document, window, CustomEvent,
    getComputedStyle: () => ({ scrollPaddingTop: '0px', scrollMarginTop: '0px' }),
    ResizeObserver: class { observe() {} },
    requestAnimationFrame(fn) { frame = fn; return 1; },
    performance: { now: () => now },
    setTimeout(fn, delay) { timer = { fn, at: now + delay }; return timer; },
    clearTimeout(id) { if (timer === id) timer = null; },
  });
  function render() {
    const update = frame;
    frame = null;
    update?.();
  }
  render();
  return {
    events, progress, box,
    scroll(percent) {
      box.top = -percent * 10;
      window.dispatchEvent(new Event('scroll'));
      render();
    },
    advance(ms) {
      now += ms;
      if (timer && now >= timer.at) {
        const { fn } = timer;
        timer = null;
        fn();
      }
      render();
    },
    hide(hidden) {
      document.hidden = hidden;
      document.dispatchEvent(new Event('visibilitychange'));
      render();
    },
  };
}

test('reading requires both thresholds and fires without another scroll', () => {
  const page = article();
  page.scroll(50);
  page.scroll(20);
  page.advance(29999);
  assert.deepEqual(page.events, []);
  page.advance(1);
  assert.deepEqual(page.events, [50]);
  page.scroll(100);
  page.scroll(0);
  page.scroll(100);
  assert.deepEqual(page.events, [50, 90]);
});

test('hidden tabs accumulate neither time nor progress; finish is independent of time', () => {
  const page = article(defaults, true);
  page.advance(60000);
  page.hide(false);
  page.advance(10000);
  page.hide(true);
  page.scroll(100);
  page.scroll(0);
  page.advance(60000);
  page.hide(false);
  assert.deepEqual(page.events, []);
  page.scroll(90);
  page.advance(19999);
  assert.deepEqual(page.events, [90]);
  page.advance(1);
  assert.deepEqual(page.events, [90, 50]);
});

test('custom thresholds work when duration is met first', () => {
  const page = article({ minDuration: '5', minProgress: '65', finishProgress: '100' });
  page.advance(5000);
  page.scroll(64);
  assert.deepEqual(page.events, []);
  page.scroll(65);
  page.scroll(99);
  assert.deepEqual(page.events, [65]);
  page.scroll(100);
  assert.deepEqual(page.events, [65, 100]);
});

test('equal milestones emit a single duration-gated event', () => {
  const page = article({ ...defaults, finishProgress: '50' });
  page.scroll(100);
  assert.deepEqual(page.events, []);
  page.advance(30000);
  page.scroll(100);
  assert.deepEqual(page.events, [50]);
});

test('invalid values fall back to defaults, while a zero duration is respected', () => {
  const page = article({ minDuration: '-1', minProgress: 'no', finishProgress: '110' });
  page.scroll(90);
  assert.deepEqual(page.events, [90]);
  page.advance(30000);
  assert.deepEqual(page.events, [90, 50]);
  const immediate = article({ ...defaults, minDuration: '0' });
  immediate.scroll(50);
  assert.deepEqual(immediate.events, [50]);
});

test('without analytics the progress bar still works', () => {
  const page = article(null);
  page.advance(60000);
  page.scroll(100);
  assert.equal(page.progress.style.transform, 'scaleX(1)');
  assert.deepEqual(page.events, []);
});

test('a short article reaches the end despite fractional scroll rounding', () => {
  const page = article();
  page.box.height = 480.25;
  page.scroll(-53);
  assert.deepEqual(page.events, []);
  page.scroll(-52);
  assert.equal(page.progress.style.transform, 'scaleX(1)');
  assert.deepEqual(page.events, [90]);
});
