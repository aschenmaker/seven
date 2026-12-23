import { pageviewCount } from '@waline/client/pageview';

const script = document.currentScript;
const serverURL = script.dataset.walineServer;

// Waline 3.4.2's pageviewCount returns only an abort function and leaves
// rejected increments unhandled. Use its article API for the single write.
async function increment(counter) {
  const base = /^(https?:)?\/\//.test(serverURL) ? serverURL : `https://${serverURL}`;
  const endpoint = base.replace(/\/$/, '') + '/api/article';
  const response = await fetch(`${endpoint}?lang=${encodeURIComponent(navigator.language)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: location.pathname, type: 'time', action: 'inc' }),
  });
  if (!response.ok) return;
  const { data, errno } = await response.json();
  const count = data?.[0]?.time;
  if (counter && !errno && typeof count === 'number') counter.textContent = count;
}

function loadCounts() {
  // Waline selects elements synchronously. Mark one batch at a time to bound
  // the length of archive requests and avoid re-fetching earlier pages.
  const pending = Array.from(document.querySelectorAll('.page-view-count[data-path]:not([data-requested])'));
  for (let i = 0; i < pending.length; i += 20) {
    const batch = pending.slice(i, i + 20);
    for (const item of batch) {
      item.dataset.path = new URL(item.dataset.path, location.href).pathname;
      item.dataset.requested = 'pending';
    }
    pageviewCount({ serverURL, selector: '.page-view-count[data-requested="pending"]', update: false });
    for (const item of batch) item.dataset.requested = 'true';
  }
}

if (document.querySelector('#hs-content[itemprop="articleBody"]')) {
  // Production counts once even with a hidden counter. Previews are read-only.
  const selector = '.page-info-pageview-count';
  const counter = document.querySelector(selector);
  if (script.hasAttribute('data-update')) {
    // A failed response may have reached the server. Never retry an increment.
    increment(counter).catch(() => console.warn('Waline page view unavailable'));
  } else if (counter) {
    pageviewCount({ serverURL, path: location.pathname, selector, update: false });
  }
} else {
  loadCounts();
  const feed = document.querySelector('#posts-container, #timeline-container');
  if (feed) new MutationObserver(loadCounts).observe(feed, { childList: true, subtree: true });
}
