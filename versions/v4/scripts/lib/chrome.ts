import { onFrameScroll, onMount, pageProgress } from "./timing.ts";

function hideLoader(loader: HTMLElement): void {
  onMount(() => {
    setTimeout(() => {
      loader.style.opacity = "0";
      setTimeout(() => {
        loader.style.display = "none";
      }, 1000);
    }, 1500);
  });
}

function trackNav(nav: HTMLElement, bar: HTMLElement | null): void {
  let previous = pageProgress();
  onFrameScroll(() => {
    const current = pageProgress();
    if (bar) {
      bar.style.width = `${current * 102}%`;
    }
    if (current === previous) {
      return;
    }
    const visible = current >= 0.05 && current - previous < 0;
    previous = current;
    nav.toggleAttribute("data-visible", visible);
  });
  for (const link of nav.querySelectorAll<HTMLAnchorElement>("[data-scroll-target]")) {
    link.addEventListener("click", (event) => {
      const target = document.getElementById(link.dataset.scrollTarget ?? "");
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  }
}

export function startChrome(): void {
  const loader = document.querySelector<HTMLElement>("[data-loader]");
  if (loader) {
    hideLoader(loader);
  }
  const nav = document.querySelector<HTMLElement>("[data-floating-nav]");
  if (nav) {
    trackNav(nav, document.querySelector<HTMLElement>("[data-progress]"));
  }
}
