import { loadActivity } from "./lib/activity.ts";
import { type Spot, startBoard } from "./lib/board.ts";
import { createPictures, type Placement } from "./lib/dots.ts";
import { createScenes, type SceneName } from "./lib/scenes.ts";
import { type Frame, still } from "./lib/surface.ts";
import { readColor } from "./lib/theme.ts";
import { byHeat, loadTiles } from "./lib/tiles.ts";

const root = document.documentElement;
const sections = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
let active = sections[0];
let changed = performance.now();

function follow(now: number): void {
  const middle = innerHeight / 2;
  const current = sections.find((section) => {
    const box = section.getBoundingClientRect();
    return box.top <= middle && box.bottom > middle;
  });
  if (current && current !== active) {
    active?.classList.remove("on");
    current.classList.add("on");
    active = current;
    changed = now;
    root.toggleAttribute("data-lights-off", current.dataset.scene === "feature");
  }
}

function boxIn(section: HTMLElement) {
  const pinned = section.firstElementChild?.getBoundingClientRect();
  return (element: Element) => {
    const box = element.getBoundingClientRect();
    return new DOMRect(box.x, box.y - (pinned?.top ?? 0), box.width, box.height);
  };
}

function placeFor(slot: HTMLElement): Placement {
  const { left, top, width, height, bottom } = slot.getBoundingClientRect();
  const words = slot.nextElementSibling?.getBoundingClientRect().right ?? 0;
  if (innerWidth <= 1000) {
    return {
      place: [left, top, width, height],
      window: [0, top, innerWidth, bottom],
      soft: [width * 0.1, 70, width * 0.1, 80],
      pitch: 6,
    };
  }
  return {
    place: [left, top, width, height],
    window: [words + 14, Math.max(top, 58), innerWidth + 1, Math.min(bottom, innerHeight - 44)],
    soft: [innerWidth * 0.2, innerHeight * 0.27, 1, innerHeight * 0.38],
    pitch: Math.max(7, innerWidth / 190),
  };
}

function copyOf(screen: HTMLCanvasElement, box: DOMRect): HTMLCanvasElement {
  const ratio = screen.width / screen.clientWidth;
  const copy = document.createElement("canvas");
  copy.width = Math.round(box.width * ratio);
  copy.height = Math.round(box.height * ratio);
  copy.getContext("2d")?.drawImage(screen, -box.left * ratio, -box.top * ratio);
  return copy;
}

async function start(field: HTMLCanvasElement, screen: HTMLCanvasElement): Promise<void> {
  const tiles = await loadTiles();
  let pictures: ReturnType<typeof createPictures>;
  const order = byHeat(tiles);
  const scenes = createScenes(tiles, order);
  const hole = document.querySelector<HTMLElement>("[data-hole]");
  const pointer = { x: -999, y: -999 };
  let activity: Awaited<ReturnType<typeof loadActivity>> | undefined;
  let cursor: Spot | undefined;
  const showPicture = ({ delta, now }: Frame) => {
    const slot = active?.querySelector<HTMLElement>("[data-source]") ?? undefined;
    return pictures?.show(slot?.dataset.source, slot && placeFor(slot), delta, now) ?? false;
  };

  const wake = startBoard({
    canvas: field,
    tiles,
    falls: true,
    arrange({ width, height, now }) {
      follow(now);
      if (!active) {
        return [];
      }
      const since = still ? Number.POSITIVE_INFINITY : now - changed;
      const scene = scenes[active.dataset.scene as SceneName];
      const arrangement = scene(active, { width, height, since, box: boxIn(active) });
      cursor = arrangement.cursor;
      return arrangement.spots;
    },
    before(frame) {
      const drawing = showPicture(frame);
      const here = active?.dataset.scene === "activity";
      const box = hole ? boxIn(hole.closest<HTMLElement>("section") ?? hole)(hole) : new DOMRect();
      const filling = activity?.draw(frame, here, box, pointer) ?? here;
      return drawing || filling;
    },
    after({ context, now }) {
      if (cursor && (still || Math.floor(now / 560) % 2 === 0)) {
        const { x, y, size } = cursor;
        context.fillStyle = readColor("--ink");
        context.fillRect(x + 0.75, y + 0.75, size - 1.5, size - 1.5);
      }
      return active?.dataset.scene === "handle" && !still;
    },
    name(x, y) {
      [pointer.x, pointer.y] = [x, y];
      return active?.dataset.scene === "activity" ? activity?.name(x, y) : undefined;
    },
  });

  const prepare = () => {
    if (!pictures) {
      pictures = createPictures(screen);
      root.classList.toggle("no-dots", !pictures);
      wake();
    }
  };
  follow(performance.now());
  if (active === sections[0]) {
    for (const name of ["scroll", "pointermove", "touchstart", "keydown"]) {
      addEventListener(name, prepare, { once: true, passive: true });
    }
  } else {
    prepare();
  }
  addEventListener("scroll", wake, { passive: true });
  document.addEventListener(
    "pointermove",
    (event) => {
      if ((event.target as Element).closest("a, button, header, [data-hole]")) {
        [pointer.x, pointer.y] = [-999, -999];
        wake();
      }
    },
    { passive: true },
  );
  document.addEventListener("focusin", (event) => {
    const section = (event.target as Element).closest<HTMLElement>("[data-scene]");
    if (section && section !== active) {
      scrollTo({ top: section.offsetTop, behavior: "instant" });
    }
  });
  let left: HTMLCanvasElement | undefined;
  addEventListener("pageswap", (event) => {
    const slot = active?.querySelector<HTMLElement>("[data-source]");
    if (!(event.viewTransition && pictures && slot)) {
      return;
    }
    pictures.show(slot.dataset.source, placeFor(slot), 0, performance.now());
    left = copyOf(screen, slot.getBoundingClientRect());
    slot.append(left);
    screen.hidden = true;
  });
  document.addEventListener("arrive", () => {
    changed = performance.now();
    left?.remove();
    screen.hidden = false;
  });
  activity = await loadActivity();
  wake();
}

const canvas = document.querySelector<HTMLCanvasElement>(".field");
const dots = document.querySelector<HTMLCanvasElement>(".dots");
follow(performance.now());
active?.classList.add("on");
if (canvas && dots) {
  start(canvas, dots);
}
