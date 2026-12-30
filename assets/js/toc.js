(() => {
  const content = document.getElementById('hs-content');
  if (!content) return;
  const progress = document.querySelector('.reader-progress');

  // Preserve Hugo's native fragment links, including repeated and non-Latin headings.
  const outline = document.querySelector('.reader-outline');
  const list = outline?.querySelector('.hs-toc');
  const sections = Array.from(list?.querySelectorAll('a[href^="#"]') || [], (link) => ({
    link,
    heading: document.getElementById(decodeURIComponent(link.hash.slice(1))),
  })).filter(({ heading }) => heading);

  const wide = window.matchMedia('(min-width: 78em)');
  if (outline) {
    const setLayout = () => {
      outline.open = wide.matches;
    };
    setLayout();
    wide.addEventListener('change', setLayout);
    outline.addEventListener('click', (event) => {
      if (!wide.matches && event.target.closest('a') && !event.metaKey && !event.ctrlKey) {
        outline.open = false;
      }
    });
  }

  function trackReading({ minDuration, minProgress, finishProgress }) {
    const percent = (value, fallback) => value > 0 && value <= 100 ? Number(value) : fallback;
    const readAt = percent(minProgress, 50);
    const finishAt = percent(finishProgress, 90);
    const reported = new Set();
    let furthest = 0;
    // Browser timeouts use a signed 32-bit delay.
    let remaining = minDuration?.trim() && minDuration >= 0 && minDuration * 1000 <= 2147483647
      ? minDuration * 1000 : 30000;
    let started;
    let timer;

    function report(threshold) {
      if (furthest >= threshold / 100 && !reported.has(threshold)) {
        reported.add(threshold);
        document.dispatchEvent(new CustomEvent('seven:read', { detail: threshold }));
      }
    }

    // Pause in background tabs. Recheck when time alone meets the read criterion.
    function visibilityChanged() {
      if (document.hidden) {
        if (timer != null) {
          clearTimeout(timer);
          timer = null;
          remaining -= performance.now() - started;
        }
        return;
      }
      if (remaining > 0 && timer == null) {
        started = performance.now();
        timer = setTimeout(() => {
          timer = null;
          remaining = 0;
          schedule();
        }, remaining);
      }
      schedule();
    }
    document.addEventListener('visibilitychange', visibilityChanged);
    visibilityChanged();

    return (value) => {
      if (document.hidden) return;
      furthest = Math.max(furthest, value);
      if (remaining <= 0) report(readAt);
      if (finishAt !== readAt) report(finishAt);
    };
  }

  function updateProgress(offset) {
    // Only the body counts. Finish when its last line enters the viewport.
    const box = content.getBoundingClientRect();
    const distance = box.height - (window.innerHeight - offset);
    // Scroll positions are rounded to pixels, while line boxes can be fractional.
    const atEnd = box.bottom <= window.innerHeight + 1;
    const value = atEnd ? 1 : distance > 0 ? (offset - box.top) / distance : 0;
    const fraction = Math.max(0, Math.min(1, value));
    progress.style.transform = `scaleX(${fraction})`;
    recordProgress?.(fraction);
  }

  let current;
  function updateOutline(offset) {
    // Near the end of the document a linked heading may not reach the top.
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    const target = atEnd && sections.find(({ link, heading }) =>
      link.hash === location.hash && heading.getBoundingClientRect().top > offset
    );
    const section = target || sections.findLast(({ heading }) => heading.getBoundingClientRect().top <= offset);
    if (current === section) return;

    current?.link.removeAttribute('aria-current');
    current = section;
    if (!current) return;
    current.link.setAttribute('aria-current', 'location');

    if (wide.matches && outline.open) {
      const item = current.link.getBoundingClientRect();
      const box = list.getBoundingClientRect();
      if (item.top < box.top) list.scrollTop += item.top - box.top;
      if (item.bottom > box.bottom) list.scrollTop += item.bottom - box.bottom;
    }
  }

  let frame;
  const reading = document.querySelector('script[data-min-progress]')?.dataset;
  const recordProgress = reading && trackReading(reading);
  function update() {
    frame = null;
    const offset = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)
      + (parseFloat(getComputedStyle(content).scrollMarginTop) || 0);
    if (progress) updateProgress(offset);
    if (sections.length) updateOutline(offset + 2);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  new ResizeObserver(schedule).observe(content.closest('article'));
  schedule();
})();
