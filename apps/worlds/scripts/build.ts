import { unshrink } from "unshrink";
import { startBoard } from "./lib/board.ts";
import { createPictures, type Placement, type Showing } from "./lib/dots.ts";
import { still } from "./lib/surface.ts";
import { loadTiles } from "./lib/tiles.ts";

const root = document.documentElement;

function placeIn(stage: HTMLElement): Placement {
  const { left, width } = stage.getBoundingClientRect();
  const height = width / 1.6;
  const small = innerWidth <= 1000;
  const side = small ? width * 0.1 : width * 0.12;
  return {
    place: [0, 0, width, height],
    window: [Math.max(0, -left), 0, Math.min(width, innerWidth - left), height],
    soft: [side, small ? 70 : height * 0.18, side, small ? 80 : height * 0.26],
    pitch: small ? 6 : Math.max(7, innerWidth / 190),
  };
}

function startBanner(stage: HTMLElement): void {
  const canvas = stage.querySelector("canvas");
  const video = stage.querySelector("video");
  const button = document.querySelector<HTMLButtonElement>("[data-playback]");
  const pictures = canvas && createPictures(canvas);
  const source = stage.dataset.source ?? "";
  const side = { picture: source, shown: 1, pan: 0 };
  const showing: Showing = { before: side, after: side, turned: 1 };
  if (!(canvas && pictures)) {
    root.classList.add("no-dots");
    return;
  }
  let seen = false;
  let running = false;
  let previous = 0;
  const tick = (now: number) => {
    if (!seen) {
      running = false;
      return;
    }
    const delta = Math.min(50, now - previous);
    previous = now;
    running = pictures.show(showing, placeIn(stage), delta, now);
    stage.classList.toggle("drawn", pictures.ready(source));
    if (running) {
      requestAnimationFrame(tick);
    }
  };
  const wake = () => {
    if (seen && !running) {
      running = true;
      previous = performance.now();
      requestAnimationFrame(tick);
    }
  };
  let wanted = !still;
  let loaded = document.readyState === "complete";
  const play = () => {
    if (!(video && button)) {
      return;
    }
    button.textContent = wanted ? "Pause recording" : "Play recording";
    if (wanted && seen && loaded) {
      pictures.film(source, video);
      video.play().catch((error: DOMException) => {
        if (error.name !== "AbortError") {
          wanted = false;
          button.textContent = "Play recording";
        }
      });
    } else {
      video.pause();
    }
  };
  button?.addEventListener("click", () => {
    wanted = !wanted;
    play();
    wake();
  });
  video?.addEventListener("timeupdate", wake);
  addEventListener("load", () => {
    loaded = true;
    play();
  });
  addEventListener("resize", wake);
  new IntersectionObserver(([entry]) => {
    seen = entry?.isIntersecting ?? false;
    wake();
    play();
  }).observe(stage);
}

function layOut(count: number, width: number) {
  const columns = Math.max(1, Math.floor(width / (width > 700 ? 24 : 17)));
  return { columns, size: width / columns, rows: Math.ceil(count / columns) };
}

async function startStrip(canvas: HTMLCanvasElement): Promise<void> {
  const tiles = (await loadTiles()).filter((tile) => tile.pictured);
  const setHeight = () => {
    const { rows, size } = layOut(tiles.length, canvas.clientWidth);
    canvas.style.height = `${rows * size}px`;
  };
  setHeight();
  addEventListener("resize", setHeight);
  startBoard({
    canvas,
    tiles,
    raised: () => tiles.findIndex((tile) => tile.href === location.pathname),
    arrange({ width }) {
      const { columns, size } = layOut(tiles.length, width);
      return tiles.map((_, index) => ({
        x: (index % columns) * size,
        y: Math.floor(index / columns) * size,
        size,
      }));
    },
  });
}

unshrink("[data-photo]", { backdrop: "blur", radius: 14 });
const banner = document.querySelector<HTMLElement>(".stage");
if (banner) {
  startBanner(banner);
}
const strip = document.querySelector<HTMLCanvasElement>("[data-strip]");
if (strip) {
  startStrip(strip);
}
document.addEventListener("keydown", (event) => {
  const busy = (event.target as Element).closest("video, audio, input, textarea, pre");
  if (
    busy ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey ||
    document.querySelector("dialog[open]")
  ) {
    return;
  }
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    const side = event.key === "ArrowLeft" ? "previous" : "next";
    document.querySelector<HTMLAnchorElement>(`.steps .${side}`)?.click();
  }
});
