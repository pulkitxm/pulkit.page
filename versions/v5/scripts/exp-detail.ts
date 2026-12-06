import { initCarousels } from "./lib/carousel.ts";
import { initLightbox } from "./lib/lightbox.ts";
import { initTabs } from "./lib/tabs.ts";

initTabs();
initCarousels();
initLightbox();

for (const button of document.querySelectorAll<HTMLElement>("[data-open-url]")) {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const url = button.dataset.openUrl;
    if (url) {
      globalThis.open(url, "_blank", "noopener,noreferrer");
    }
  });
}

for (const img of document.querySelectorAll<HTMLImageElement>("img[data-fade]")) {
  img.classList.add("opacity-0");
  const show = () => requestAnimationFrame(() => img.classList.remove("opacity-0"));
  if (img.complete && img.naturalWidth) {
    show();
  } else {
    img.addEventListener("load", show, { once: true });
  }
}

for (const video of document.querySelectorAll<HTMLVideoElement>("video[data-autoplay]")) {
  video.autoplay = true;
  if (video.paused && video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
    video.play().catch(() => undefined);
  }
}
