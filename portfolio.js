const viewport = document.querySelector(".tech-viewport");
const track = viewport.querySelector(".tech-track");
const toggle = document.querySelector(".tech-toggle");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const lastCard = track.lastElementChild;
const copies = [...track.children].map((card) => {
  const copy = card.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  return copy;
});

let paused = false;
let visible = false;
let frame = 0;
let previousTime = 0;
let distance = 0;

function advanceCards(time) {
  if (previousTime) {
    distance += Math.min(time - previousTime, 50) * 0.035;
    const step = Math.floor(distance);
    if (step) {
      const loopWidth = copies[0].offsetLeft - track.firstElementChild.offsetLeft;
      if (loopWidth) viewport.scrollLeft = (viewport.scrollLeft + step) % loopWidth;
      distance -= step;
    }
  }
  previousTime = time;
  frame = requestAnimationFrame(advanceCards);
}

function updateMotion() {
  const shouldMove = visible && !paused && !toggle.hidden && !document.hidden
    && !viewport.matches(":hover, :focus-within");

  if (shouldMove && !frame) {
    frame = requestAnimationFrame(advanceCards);
  } else if (!shouldMove && frame) {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    distance = 0;
  }
}

function syncCarousel() {
  const cardsWidth = lastCard.offsetLeft - track.firstElementChild.offsetLeft + lastCard.offsetWidth;
  const canLoop = !reducedMotion.matches && cardsWidth > viewport.clientWidth;
  if (!canLoop) {
    for (const card of copies) card.remove();
  } else if (!copies[0].isConnected) {
    track.append(...copies);
  }
  toggle.hidden = !canLoop;
  updateMotion();
}

toggle.addEventListener("click", () => {
  paused = !paused;
  toggle.textContent = paused ? "Reanudar" : "Pausar";
  updateMotion();
});
for (const event of ["pointerenter", "pointerleave", "focus", "blur"]) {
  viewport.addEventListener(event, updateMotion);
}
document.addEventListener("visibilitychange", updateMotion);
reducedMotion.addEventListener("change", syncCarousel);
new ResizeObserver(syncCarousel).observe(viewport);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateMotion();
}).observe(viewport);
syncCarousel();
