import { clamp, scrollFrameEvent } from "./timing.ts";

const lerp = 0.1;
const lineHeight = 100 / 6;

export function startSmoothScroll(): void {
  const root = document.documentElement;
  let target = window.scrollY;
  let animated = target;
  let running = false;
  let scrolling = false;
  let last = 0;
  let skipNext = false;

  const limit = () => Math.max(0, root.scrollHeight - window.innerHeight);

  const frame = (time: number) => {
    if (!running) {
      return;
    }
    const delta = last ? Math.max(0, time - last) / 1000 : 1 / 60;
    last = time;
    animated += (target - animated) * (1 - Math.exp(-60 * lerp * delta));
    let done = false;
    if (Math.round(animated) === target) {
      animated = target;
      done = true;
    }
    scrolling = true;
    window.scrollTo(0, animated);
    globalThis.dispatchEvent(new Event(scrollFrameEvent));
    if (done) {
      running = false;
      scrolling = false;
      skipNext = true;
      requestAnimationFrame(() => {
        skipNext = false;
      });
      return;
    }
    requestAnimationFrame(frame);
  };

  window.addEventListener(
    "wheel",
    (event) => {
      if (event.ctrlKey || event.deltaY === 0) {
        return;
      }
      event.preventDefault();
      let delta = event.deltaY;
      if (event.deltaMode === 1) {
        delta *= lineHeight;
      } else if (event.deltaMode === 2) {
        delta *= window.innerHeight;
      }
      const next = clamp(Math.round(target + delta), 0, limit());
      if (next === target) {
        return;
      }
      target = next;
      if (!running) {
        running = true;
        last = 0;
        requestAnimationFrame(frame);
      }
    },
    { passive: false },
  );

  window.addEventListener("scroll", () => {
    if (skipNext || scrolling) {
      return;
    }
    animated = window.scrollY;
    target = animated;
  });
}
