import { loadActivity } from "./lib/activity.ts";
import { type Spot, startBoard } from "./lib/board.ts";
import { createPictures, type Placement, type Showing } from "./lib/dots.ts";
import { createScenes, fly, type SceneName } from "./lib/scenes.ts";
import { approach, clamp, ramp, still } from "./lib/surface.ts";
import { readColor } from "./lib/theme.ts";
import { byHeat, loadTiles } from "./lib/tiles.ts";

const root = document.documentElement;
const sections = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
const travel = 0.12;
let active = sections[0];
let changed = 0;

function isNarrow(): boolean {
  return innerWidth <= 1000;
}

function readScroll(): number {
  let place = 0;
  for (const [index, section] of sections.entries()) {
    const { top, height } = section.getBoundingClientRect();
    if (top > 0.5) {
      break;
    }
    place = index + (index < sections.length - 1 ? clamp(-top / height) : 0);
  }
  return still ? Math.round(place) : place;
}

function follow(place: number, now: number): void {
  const current = sections[Math.round(place)];
  if (current && current !== active) {
    active?.classList.remove("on");
    current.classList.add("on");
    active = current;
    root.toggleAttribute("data-lights-off", current.dataset.scene === "feature");
  }
  if (place < sections.length - 1.03) {
    changed = now;
  }
}

function drift(place: number): void {
  const lowest = isNarrow() ? 0.5 : 0;
  for (const index of [Math.floor(place), Math.ceil(place)]) {
    const words = sections[index]?.querySelector<HTMLElement>(".about-it");
    if (words) {
      words.style.transform = `translateY(${((index - place + lowest) * travel * 100).toFixed(3)}svh)`;
    }
  }
}

function sourceOf(index: number): string | undefined {
  return sections[index]?.querySelector<HTMLElement>("[data-source]")?.dataset.source;
}

function showingAt(place: number): Showing | undefined {
  const index = Math.floor(place);
  const share = place - index;
  const [leaving, coming] = [sourceOf(index), sourceOf(index + 1)];
  const before = leaving && {
    picture: leaving,
    shown: coming ? 1 : 1 - ramp(share, 0, 0.6),
    pan: share * travel,
  };
  const after = coming && {
    picture: coming,
    shown: leaving ? 1 : ramp(share, 0.4, 1),
    pan: (share - 1) * travel,
  };
  if (before && after) {
    return { before, after, turned: ramp(share, 0.12, 0.88) };
  }
  const only = before || after;
  return only ? { before: only, after: only, turned: 1 } : undefined;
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
  if (isNarrow()) {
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
  const filled = sections.findIndex((section) => section.dataset.scene === "activity");
  const holeBox = () =>
    new DOMRect(hole?.offsetLeft, hole?.offsetTop, hole?.offsetWidth, hole?.offsetHeight);
  const pointer = { x: -999, y: -999 };
  let activity: Awaited<ReturnType<typeof loadActivity>> | undefined;
  let cursor: Spot | undefined;
  let place = readScroll();
  const slotAt = (index: number) =>
    sections[index]?.querySelector<HTMLElement>("[data-source]") ?? undefined;
  const showPicture = (delta: number, now: number) => {
    const slot = slotAt(Math.floor(place)) ?? slotAt(Math.ceil(place));
    return pictures?.show(showingAt(place), slot && placeFor(slot), delta, now) ?? false;
  };

  const wake = startBoard({
    canvas: field,
    tiles,
    falls: true,
    arrange({ width, height, now }) {
      const goal = readScroll();
      follow(goal, now);
      const since = still ? Number.POSITIVE_INFINITY : now - changed;
      const [here, next] = [Math.floor(goal), Math.ceil(goal)].map((index) => {
        const section = sections[index] as HTMLElement;
        const view = { width, height, since, box: boxIn(section) };
        return scenes[section.dataset.scene as SceneName](section, view);
      });
      cursor = next?.cursor;
      return fly(here?.spots ?? [], next?.spots ?? [], goal % 1);
    },
    before(frame) {
      const goal = readScroll();
      place = still ? goal : approach(place, goal, 1 - Math.exp(-frame.delta * 0.011));
      const away = place - filled;
      const amount = away < 0 ? ramp(away, -0.55, 0) : 1 - ramp(away, 0, 0.6);
      const filling = activity?.draw(frame, amount, holeBox(), pointer) ?? false;
      const drawing = showPicture(frame.delta, frame.now);
      drift(place);
      return drawing || filling || place !== goal;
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
  if (place === 0) {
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
    showPicture(0, performance.now());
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
follow(readScroll(), performance.now());
active?.classList.add("on");
if (canvas && dots) {
  start(canvas, dots);
}
