import { still } from "./stage.ts";

function preview(link: HTMLAnchorElement): void {
  const cover = link.querySelector(".cover");
  const source = link.dataset.video;
  if (!(cover && source)) {
    return;
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  link.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || still) {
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
    clearTimeout(timer);
    const video = cover.querySelector("video");
    if (video) {
      video.classList.remove("playing");
      setTimeout(() => {
        video.removeAttribute("src");
        video.remove();
      }, 260);
    }
  });
}

export function startCards(cards: readonly HTMLElement[]): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (isIntersecting) {
          target.classList.add("developed");
          observer.unobserve(target);
        }
      }
    },
    { threshold: 0.15 },
  );
  for (const card of cards) {
    observer.observe(card);
    const link = card.querySelector("a");
    if (link) {
      preview(link);
    }
  }
}
