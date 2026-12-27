import { hush, say } from "./notch.ts";
import { still } from "./surface.ts";

function preview(link: HTMLAnchorElement): void {
  const cover = link.querySelector<HTMLElement>(".cover");
  const source = link.dataset.video;
  let timer: ReturnType<typeof setTimeout> | undefined;
  link.addEventListener("click", (event) => {
    if (cover && !(event.metaKey || event.ctrlKey || event.shiftKey)) {
      cover.style.viewTransitionName = "picture";
    }
  });
  link.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") {
      return;
    }
    if (link.closest(".tiny")) {
      say(
        link.querySelector("strong")?.textContent ?? "",
        link.querySelector(".tagline")?.textContent ?? "",
        link.dataset.color,
      );
      return;
    }
    if (!(cover && source) || still) {
      return;
    }
    timer = setTimeout(() => {
      const video = document.createElement("video");
      video.src = source;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.addEventListener("playing", () => video.classList.add("playing"), { once: true });
      cover.append(video);
      video.play().catch(() => video.remove());
    }, 220);
  });
  link.addEventListener("pointerleave", () => {
    hush();
    clearTimeout(timer);
    const video = cover?.querySelector("video");
    video?.removeAttribute("src");
    video?.remove();
  });
}

export function startCards(): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-build] a")) {
    preview(link);
  }
  addEventListener("pageshow", () => {
    for (const cover of document.querySelectorAll<HTMLElement>("[data-build] .cover")) {
      cover.style.viewTransitionName = "";
    }
  });
}
