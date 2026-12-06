import { initCounters, initParallax, initReveals } from "./lib/in-view.ts";

const spawnDistance = 55;
const trailLifetime = 900;

function goToSchedule(): void {
  for (const button of document.querySelectorAll<HTMLElement>("[data-go-schedule]")) {
    button.addEventListener("click", () => {
      sessionStorage.setItem("contact-tab", "schedule");
      globalThis.location.href = "/contact/";
    });
  }
}

function stickyCta(): void {
  const bar = document.querySelector<HTMLElement>("[data-sticky-cta]");
  const button = bar?.querySelector<HTMLButtonElement>("button");
  if (!(bar && button)) {
    return;
  }
  const update = () => {
    const show = globalThis.scrollY > 520;
    bar.classList.toggle("translate-y-0", show);
    bar.classList.toggle("opacity-100", show);
    bar.classList.toggle("translate-y-6", !show);
    bar.classList.toggle("opacity-0", !show);
    bar.setAttribute("aria-hidden", String(!show));
    button.tabIndex = show ? 0 : -1;
  };
  update();
  globalThis.addEventListener("scroll", update, { passive: true });
}

function cursorTrail(): void {
  const container = document.querySelector<HTMLElement>("[data-cursor-trail]");
  const layer = container?.querySelector<HTMLElement>("[data-trail-layer]");
  const images = (container?.dataset.trailImages ?? "").split(",").filter(Boolean);
  const fine = globalThis.matchMedia("(pointer: fine)").matches;
  const reduced = globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!(container && layer) || images.length === 0 || !fine || reduced) {
    layer?.remove();
    return;
  }
  let counter = 0;
  let last: { x: number; y: number } | null = null;
  container.addEventListener("mousemove", (event) => {
    const rect = container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (last && Math.hypot(x - last.x, y - last.y) < spawnDistance) {
      return;
    }
    last = { x, y };
    const id = counter;
    counter += 1;
    const image = document.createElement("img");
    image.src = images[id % images.length] ?? "";
    image.alt = "";
    image.setAttribute("aria-hidden", "true");
    image.className =
      "absolute h-28 w-44 -translate-x-1/2 -translate-y-1/2 rounded-xl object-cover shadow-lg sm:h-32 sm:w-52";
    image.style.left = `${x}px`;
    image.style.top = `${y}px`;
    const rotate = `${((id % 7) - 3) * 4}deg`;
    layer.append(image);
    image.animate(
      [
        { opacity: 0.85, scale: "1", rotate },
        { opacity: 0, scale: "0.62", rotate },
      ],
      { duration: trailLifetime, easing: "ease-out", fill: "forwards" },
    );
    setTimeout(() => image.remove(), trailLifetime);
  });
  container.addEventListener("mouseleave", () => {
    last = null;
  });
}

initReveals();
initCounters();
initParallax();
goToSchedule();
stickyCta();
cursorTrail();
