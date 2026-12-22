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

  function updateProgress(offset) {
    // Only the body counts. Finish when its last line enters the viewport.
    const box = content.getBoundingClientRect();
    const distance = box.height - (window.innerHeight - offset);
    const value = distance > 0 ? (offset - box.top) / distance : Number(box.bottom <= window.innerHeight);
    progress.style.transform = `scaleX(${Math.max(0, Math.min(1, value))})`;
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
  function update() {
    frame = null;
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
      + parseFloat(getComputedStyle(content).scrollMarginTop);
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
