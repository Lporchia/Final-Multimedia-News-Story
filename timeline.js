const viewport = document.querySelector(".timeline-viewport");
const track = document.querySelector(".timeline-track");

if (viewport && track) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const originalCards = [...track.children];
  const duplicate = track.cloneNode(true);
  duplicate.removeAttribute("id");
  duplicate.setAttribute("aria-hidden", "true");
  duplicate.querySelectorAll("a").forEach((link) => link.setAttribute("tabindex", "-1"));
  track.append(...[...duplicate.children]);

  let loopLength = 0;
  let lastFrame = 0;
  let pointerPaused = false;
  let focusPaused = false;

  const isPaused = () => reducedMotion.matches || pointerPaused || focusPaused || document.hidden;

  const measureTrack = () => {
    loopLength = originalCards.reduce((width, card) => {
      const style = window.getComputedStyle(card);
      return width + card.getBoundingClientRect().width + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
    }, 0) + Math.max(0, originalCards.length - 1) * parseFloat(window.getComputedStyle(track).columnGap);
  };

  const animate = (time) => {
    if (lastFrame && !isPaused() && loopLength > 0) {
      viewport.scrollLeft += (time - lastFrame) * 0.018;
      if (viewport.scrollLeft >= loopLength) {
        viewport.scrollLeft -= loopLength;
      }
    }
    lastFrame = time;
    window.requestAnimationFrame(animate);
  };

  viewport.addEventListener("pointerenter", () => {
    pointerPaused = true;
  });

  viewport.addEventListener("pointerleave", () => {
    pointerPaused = false;
  });

  viewport.addEventListener("focusin", () => {
    focusPaused = true;
  });

  viewport.addEventListener("focusout", (event) => {
    if (!viewport.contains(event.relatedTarget)) {
      focusPaused = false;
    }
  });

  window.addEventListener("resize", measureTrack);
  measureTrack();
  window.requestAnimationFrame(animate);
}
