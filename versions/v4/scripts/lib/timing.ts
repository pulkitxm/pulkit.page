const mountAt = 420;

export const scrollFrameEvent = "smooth-scroll-frame";

export const easeOut = "cubic-bezier(0, 0, 0.58, 1)";

export function onMount(run: () => void): void {
  setTimeout(run, Math.max(0, mountAt - performance.now()));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function pageProgress(): number {
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  return limit > 0 ? clamp(window.scrollY / limit, 0, 1) : 1;
}

export function documentTop(element: Element): number {
  return element.getBoundingClientRect().top + window.scrollY;
}

export function onFrameScroll(update: () => void): void {
  window.addEventListener("scroll", update, { passive: true });
  globalThis.addEventListener(scrollFrameEvent, update);
  window.addEventListener("resize", update);
  update();
}
