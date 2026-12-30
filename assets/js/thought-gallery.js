// Alpine creates fresh timeline entries after pagination and date filtering.
customElements.define("thought-gallery", class extends HTMLElement {
  connectedCallback() {
    const controls = this.querySelector(".thought-controls[hidden]");
    if (!controls) return;
    initThoughtCarousel(this);
    controls.hidden = false;
  }
});

function initThoughtCarousel(gallery) {
  const track = gallery.querySelector(".thought-slides");
  const dots = gallery.querySelector(".thought-dots").children;
  const count = gallery.querySelector(".thought-count");
  const total = track.children.length;
  let current = -1;
  let destination = null;

  // While a smooth scroll is in flight, repeated clicks advance from its target.
  function update() {
    const index = track.clientWidth ? Math.round(track.scrollLeft / track.clientWidth) : 0;
    if (index === destination) destination = null;
    if (index === current || !dots[index]) return;
    dots[current]?.classList.remove("active");
    dots[index].classList.add("active");
    // Enter should enlarge the visible photo after using the arrow keys.
    for (const slide of track.children) slide.tabIndex = -1;
    track.children[index].tabIndex = 0;
    if (track.contains(document.activeElement)) {
      track.children[index].focus({ preventScroll: true });
    }
    current = index;
    count.textContent = `${current + 1} / ${total}`;
  }

  function move(step) {
    destination = ((destination ?? current) + step + total) % total;
    track.scrollTo({
      left: destination * track.clientWidth,
      behavior: Math.abs(destination - current) > 1 ? "instant" : "auto",
    });
  }

  function cancelDestination() {
    destination = null;
  }

  track.addEventListener("pointerdown", cancelDestination);
  track.addEventListener("wheel", cancelDestination, { passive: true });
  gallery.querySelector(".thought-prev").addEventListener("click", () => move(-1));
  gallery.querySelector(".thought-next").addEventListener("click", () => move(1));
  gallery.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  });
  track.addEventListener("scroll", update, { passive: true });
  update();
}
