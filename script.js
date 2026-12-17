function initHome() {
  const track = document.getElementById("galleryTrack");
  const previous = document.getElementById("galleryPrev");
  const next = document.getElementById("galleryNext");

  if (!track || !previous || !next || track.children.length < 2) return;

  const gallery = track.closest("#galeri");
  if (!gallery) return;

  let dots = document.getElementById("galleryDots");
  if (!dots) {
    dots = document.createElement("div");
    dots.id = "galleryDots";
    gallery.append(dots);
  }

  dots.classList.add("gallery-dots");
  dots.hidden = false;

  const cards = Array.from(track.children);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let moving = false;
  let autoplay;

  const buttons = cards.map((card, index) => {
    const button = document.createElement("button");
    const name = card.querySelector("img")?.alt || `Foto ${index + 1}`;

    button.type = "button";
    button.className = "gallery-dot";
    button.setAttribute("aria-label", `Tampilkan ${name}`);

    button.addEventListener("click", () => {
      if (moving) return;

      track.append(...cards.slice(index), ...cards.slice(0, index));
      updateDots();
      restartAutoplay();
    });

    return button;
  });

  dots.replaceChildren(...buttons);

  function updateDots() {
    buttons.forEach((button, index) => {
      const active = track.firstElementChild === cards[index];
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  async function move(direction) {
    if (moving) return;
    moving = true;

    const first = track.firstElementChild;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const distance = first.getBoundingClientRect().width + gap;
    let animation;

    if (direction < 0) track.prepend(track.lastElementChild);

    try {
      if (!reduceMotion.matches && distance > 0 && track.animate) {
        animation = track.animate(
          [
            { transform: `translateX(${direction > 0 ? 0 : -distance}px)` },
            { transform: `translateX(${direction > 0 ? -distance : 0}px)` },
          ],
          { duration: 400, easing: "ease", fill: "forwards" },
        );

        await animation.finished.catch(() => {});
      }
    } finally {
      if (direction > 0) track.append(first);
      animation?.cancel();
      moving = false;
      updateDots();
    }
  }

  function restartAutoplay() {
    clearInterval(autoplay);

    if (!reduceMotion.matches && !document.hidden) {
      autoplay = setInterval(() => move(1), 4000);
    }
  }

  previous.addEventListener("click", () => {
    move(-1);
    restartAutoplay();
  });

  next.addEventListener("click", () => {
    move(1);
    restartAutoplay();
  });

  document.addEventListener("visibilitychange", restartAutoplay);
  reduceMotion.addEventListener("change", restartAutoplay);

  updateDots();
  restartAutoplay();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHome, { once: true });
} else {
  initHome();
}