import { startCards } from "./lib/cards.ts";
import { createHalftone } from "./lib/gl/halftone.ts";
import { createStage, still } from "./lib/stage.ts";

function resume(video: HTMLVideoElement): void {
  video.play().catch(() => video.pause());
}

function startStage(stage: HTMLElement): void {
  const canvas = stage.querySelector("canvas");
  const image = stage.querySelector("img");
  const button = stage.querySelector<HTMLButtonElement>("[data-playback]");
  if (!(canvas && image)) {
    return;
  }
  const video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  let paused = still;
  const label = () => {
    if (button) {
      button.textContent = paused ? "Play recording" : "Pause recording";
      button.ariaPressed = String(!paused);
    }
  };
  const source = canvas.dataset.video;
  const start = async (play: (recording: HTMLVideoElement) => void) => {
    video.src = source ?? "";
    video.addEventListener("playing", () => play(video), { once: true });
    try {
      await video.play();
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        paused = true;
        label();
      }
    }
  };
  createStage(canvas, ({ gl }) => {
    const halftone = createHalftone(gl);
    const open = async () => {
      await halftone.show(image.getAttribute("src") ?? "");
      stage.classList.add("drawn");
      if (source && !paused) {
        await start(halftone.play);
      }
    };
    open();
    button?.addEventListener("click", () => {
      paused = !paused;
      label();
      if (paused) {
        video.pause();
      } else if (video.src) {
        resume(video);
      } else {
        start(halftone.play);
      }
    });
    return (frame) => {
      const { width, height } = frame;
      const reach = width > 860 ? 130 : 34;
      const wide = Math.min(width - (width > 860 ? reach * 1.7 : 30), (height - reach) * 1.6);
      const tall = wide / 1.6;
      const top = (height - tall) / 2;
      halftone.draw(
        { left: (width - wide) / 2, top, width: wide, height: tall, reach },
        frame,
        still ? 0 : 1200,
      );
    };
  });
  label();
  new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) {
      video.pause();
    } else if (!paused && video.src) {
      resume(video);
    }
  }).observe(stage);
}

const main = document.querySelector<HTMLElement>("[data-stage]");
if (main) {
  startStage(main);
}
startCards([...document.querySelectorAll<HTMLElement>("[data-build]")]);
document.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector("dialog[open]")) {
    return;
  }
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    const side = event.key === "ArrowLeft" ? "previous" : "next";
    document.querySelector<HTMLAnchorElement>(`.steps .${side}`)?.click();
  }
});
