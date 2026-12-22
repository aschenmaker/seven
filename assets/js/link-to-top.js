let linksMatches = document.querySelectorAll('a[data-title-of-head]');

for (let i = 0; i < linksMatches.length; i++) {
  linksMatches[i].addEventListener('click', (e) => {
    e.preventDefault();
    e.currentTarget.parentElement.scrollIntoView({ behavior: 'smooth' });
  });
}
