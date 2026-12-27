import { still } from "./surface.ts";

function cover(picture: HTMLElement): void {
  picture.classList.remove("whole", "shown");
}

async function uncover(picture: HTMLElement): Promise<void> {
  picture.classList.add("shown");
  if (!still) {
    await Promise.allSettled(picture.getAnimations().map((animation) => animation.finished));
  }
  if (picture.classList.contains("shown")) {
    picture.classList.add("whole");
  }
}

function watch(frames: readonly HTMLElement[]): void {
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      const image = isIntersecting && target.querySelector("img");
      if (image) {
        observer.unobserve(target);
        image
          .decode()
          .catch(() => undefined)
          .then(() => uncover(image));
      }
    }
  });
  for (const frame of frames) {
    observer.observe(frame);
  }
}

function startPreview(link: HTMLAnchorElement): void {
  const frame = link.querySelector<HTMLElement>(".cover");
  const source = link.dataset.video;
  if (!(frame && source) || still) {
    return;
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  link.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || link.closest(".wall")) {
      return;
    }
    timer = setTimeout(() => {
      const video = document.createElement("video");
      video.src = source;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.addEventListener("playing", () => uncover(video), { once: true });
      frame.append(video);
      video.play().catch(() => video.remove());
    }, 160);
  });
  link.addEventListener("pointerleave", () => {
    clearTimeout(timer);
    for (const video of frame.querySelectorAll("video")) {
      cover(video);
      Promise.allSettled(video.getAnimations().map((animation) => animation.finished)).then(() => {
        video.pause();
        video.remove();
      });
    }
  });
}

export function startPictures(): void {
  const frames = [...document.querySelectorAll<HTMLElement>(".cover")];
  watch(frames);
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-build] > a")) {
    startPreview(link);
  }
  document.addEventListener("arrive", () => {
    const again = frames.filter((frame) => !frame.style.viewTransitionName);
    for (const frame of again) {
      const image = frame.querySelector("img");
      if (image) {
        image.style.transition = "none";
        cover(image);
        image.getBoundingClientRect();
        image.style.transition = "";
      }
    }
    watch(again);
  });
}
