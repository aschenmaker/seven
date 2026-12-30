(() => {
  const dialog = document.getElementById("image-preview");
  if (!dialog?.showModal) return;

  const preview = new Image();
  preview.draggable = false;
  dialog.prepend(preview);

  let images = [];
  let index = 0;
  let controls;
  let scrollTop;
  let closing = false;
  let touch;

  function showImage(next) {
    index = (next + images.length) % images.length;
    const image = images[index];
    const link = image.closest(".thought-zoom");
    preview.alt = image.alt;
    preview.src = image.currentSrc || image.src;

    // Keep the thumbnail visible until the original is ready.
    if (link && link.href !== preview.src) {
      const full = new Image();
      full.onload = () => {
        if (images[index] === image) preview.src = full.src;
      };
      full.src = link.href;
    }

    if (controls) {
      controls.querySelector(".thought-count").textContent = `${index + 1} / ${images.length}`;
      const track = link.parentElement;
      track.scrollTo({ left: index * track.clientWidth, behavior: "instant" });
    }
  }

  // Both the thumbnail and preview contain the image without cropping it.
  // A slide can have a different aspect ratio from the first photo.
  function zoom(direction) {
    const image = images[index];
    if (!image.naturalWidth || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = image.getBoundingClientRect();
    const fit = (width, height) => Math.min(width / image.naturalWidth, height / image.naturalHeight);
    const scale = fit(box.width, box.height) / fit(preview.clientWidth, preview.clientHeight);
    const x = box.left + box.width / 2 - dialog.clientWidth / 2;
    const y = box.top + box.height / 2 - dialog.clientHeight / 2;
    return preview.animate(
      [{ transform: `translate(${x}px, ${y}px) scale(${scale})` }, { transform: "none" }],
      { duration: 450, easing: "ease", direction },
    );
  }

  function open(image) {
    const gallery = image.closest("[data-thought-carousel]");
    images = gallery ? Array.from(gallery.querySelectorAll(".thought-zoom > img")) : [image];
    controls = gallery?.querySelector(".thought-controls")?.cloneNode(true);
    if (controls) {
      controls.hidden = false;
      dialog.append(controls);
    }
    scrollTop = window.scrollY;
    showImage(images.indexOf(image));
    dialog.showModal();
    zoom("normal");
  }

  async function close() {
    if (closing || !dialog.open) return;
    closing = true;
    const [opening] = preview.getAnimations();
    if (opening) opening.reverse();
    await (opening || zoom("reverse"))?.finished;
    dialog.close();
    controls?.remove();
    preview.removeAttribute("src");
    images[index].closest(".thought-zoom")?.focus({ preventScroll: true });
    images = [];
    touch = null;
    closing = false;
  }

  // Timeline photos can be replaced without a page load.
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const trigger = event.target.closest("img.data-image, .thought-zoom");
    if (!trigger) return;
    event.preventDefault();
    open(trigger.querySelector("img") || trigger);
  });

  dialog.addEventListener("click", (event) => {
    if (closing) return;
    if (event.target.closest(".thought-prev")) showImage(index - 1);
    else if (event.target.closest(".thought-next")) showImage(index + 1);
    else close();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (!controls || closing || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    showImage(index + (event.key === "ArrowLeft" ? -1 : 1));
  });
  dialog.addEventListener("touchstart", (event) => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  });
  dialog.addEventListener("touchend", (event) => {
    if (!controls || !touch || closing) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) {
      event.preventDefault();
      showImage(index + (dx < 0 ? 1 : -1));
    }
  });
  window.addEventListener("scroll", () => {
    if (dialog.open && Math.abs(window.scrollY - scrollTop) > 20) close();
  });
})();
