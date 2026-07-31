(function () {
  const sentinel = document.getElementById('scroll-sentinel');
  if (!sentinel) return;

  const container = document.getElementById('posts-container');
  const noMore = document.getElementById('no-more-posts');
  let nextURL = sentinel.dataset.next;
  let loading = false;
  const loadedURLs = new Set();

  function loadMore() {
    if (loading || !nextURL || loadedURLs.has(nextURL)) return;
    loading = true;
    loadedURLs.add(nextURL);

    fetch(nextURL)
      .then(function (res) { return res.text(); })
      .then(function (html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const newPosts = doc.querySelectorAll('#posts-container .post-item');

        newPosts.forEach(function (post) {
          container.appendChild(document.adoptNode(post));
          if (window.Alpine) {
            Alpine.initTree(post);
          }
        });

        // Check for next page in fetched document
        const newSentinel = doc.getElementById('scroll-sentinel');
        if (newSentinel && newSentinel.dataset.next) {
          nextURL = newSentinel.dataset.next;
          sentinel.dataset.next = nextURL;
        } else {
          // No more pages
          nextURL = null;
          sentinel.style.display = 'none';
          if (noMore) {
            noMore.classList.remove('hidden');
          }
        }

        loading = false;
      })
      .catch(function () {
        loading = false;
      });
  }

  // IntersectionObserver to trigger loading
  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          loadMore();
        }
      });
    },
    { rootMargin: '200px' }
  );

  observer.observe(sentinel);
})();
