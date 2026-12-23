(() => {
  const options = document.currentScript.dataset;
  const provider = document.querySelector('script[data-goatcounter]');

  // count.js loads asynchronously. A short article may finish before it arrives.
  function count(path, click = false) {
    const send = () => window.goatcounter?.count?.({ path, event: true, no_session: click });
    if (window.goatcounter?.count) send();
    else provider?.addEventListener('load', send, { once: true });
  }

  if ('minProgress' in options) {
    document.addEventListener('seven:read', ({ detail }) => count(`read-${detail}|${location.pathname}`));
  }

  // Delegation also covers infinite scroll cards and Algolia's dynamic hits.
  function trackClick(event) {
    if (event.button !== (event.type === 'auxclick' ? 1 : 0)) return;
    const link = event.target.closest('a[href]');
    if (!link || !['http:', 'https:'].includes(link.protocol)) return;

    const source = link.dataset.postSource;
    if (source && (source === 'search' ? 'trackSearch' in options : 'trackPost' in options)) {
      count(`post-open|${source}|${link.pathname}`, true);
    } else if ('trackExternal' in options && link.origin !== location.origin && link.closest('#hs-content')) {
      // Do not include URL credentials, query parameters or fragments in event names.
      count(`external-link|${location.pathname}|${link.host}${link.pathname}`, true);
    }
  }

  if ('trackPost' in options || 'trackSearch' in options || 'trackExternal' in options) {
    document.addEventListener('click', trackClick);
    document.addEventListener('auxclick', trackClick);
  }
})();
