import { startCards } from "./lib/cards.ts";
import { drawPicture, loadPicture } from "./lib/picture.ts";
import { startStrip } from "./lib/strip.ts";
import { animate, still } from "./lib/surface.ts";

async function resolvePicture(stage: HTMLElement): Promise<void> {
  const canvas = stage.querySelector("canvas");
  const image = stage.querySelector("img");
  if (!(canvas && image) || still) {
    canvas?.remove();
    return;
  }
  const picture = await loadPicture(image.src);
  let progress = 0;
  animate(canvas, ({ context, width, height, delta }) => {
    progress = Math.min(1, progress + delta / 1100);
    drawPicture(context, picture, [0, 0, width, height], progress);
    if (progress === 1) {
      canvas.remove();
    }
    return progress < 1;
  });
}

function startRecording(stage: HTMLElement): void {
  const video = stage.querySelector("video");
  const button = document.querySelector<HTMLButtonElement>("[data-playback]");
  if (!(video && button)) {
    return;
  }
  let wanted = !still;
  const update = () => {
    button.textContent = wanted ? "Pause recording" : "Play recording";
    if (wanted) {
      video.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          wanted = false;
          button.textContent = "Play recording";
        }
      });
    } else {
      video.pause();
    }
  };
  video.addEventListener("playing", () => video.classList.add("playing"));
  button.addEventListener("click", () => {
    wanted = !wanted;
    update();
  });
  new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) {
      update();
    } else {
      video.pause();
    }
  }).observe(stage);
}

const frame = document.querySelector<HTMLElement>("[data-stage]");
if (frame) {
  resolvePicture(frame);
  startRecording(frame);
}
const strip = document.querySelector<HTMLCanvasElement>("[data-strip]");
if (strip) {
  startStrip(strip);
}
startCards();
document.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector("dialog[open]")) {
    return;
  }
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    const side = event.key === "ArrowLeft" ? "previous" : "next";
    document.querySelector<HTMLAnchorElement>(`.steps .${side}`)?.click();
  }
});
