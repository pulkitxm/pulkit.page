import { hush, say } from "./lib/notch.ts";
import { type Box, drawPicture, loadPicture, type Picture } from "./lib/picture.ts";
import { createScenes, type SceneName, type Spot } from "./lib/scenes.ts";
import { animate, clamp, noise, still } from "./lib/surface.ts";
import { byColor, drawThumbnail, loadThumbnails, loadTiles, type Tile } from "./lib/tiles.ts";

interface Opening {
  index: number;
  progress: number;
  picture?: Picture;
}

const reach = 74;

function ease(value: number): number {
  return value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2;
}

function blend(from: Box, to: Box, amount: number): Box {
  const mix = (at: 0 | 1 | 2 | 3) => from[at] + (to[at] - from[at]) * amount;
  return [mix(0), mix(1), mix(2), mix(3)];
}

function startField(canvas: HTMLCanvasElement, tiles: readonly Tile[]): void {
  const order = byColor(tiles);
  const scenes = createScenes(tiles, order);
  const thumbnails = loadThumbnails();
  const sections = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
  const spots: (Spot & { lift: number })[] = tiles.map((_, index) => ({
    x: noise(index, 1) * innerWidth,
    y: -40 - noise(index, 2) * innerHeight * 0.9,
    size: 14,
    lift: 0,
  }));
  const openings = new Map<string, Opening>();
  const pointer = { x: -999, y: -999 };
  let active = sections[0];
  let changed = performance.now();
  let hovered = -1;
  let leaving = "";
  document.documentElement.classList.add("live");
  active?.classList.add("on");

  const opening = (href: string): Opening => {
    const known = openings.get(href);
    if (known) {
      return known;
    }
    const index = tiles.findIndex((tile) => tile.href === href);
    const created: Opening = { index, progress: 0 };
    openings.set(href, created);
    const source = tiles[index]?.image;
    if (source) {
      loadPicture(source).then((picture) => {
        created.picture = picture;
      });
    }
    return created;
  };

  const boxIn = (section: HTMLElement) => {
    const pinned = section.firstElementChild?.getBoundingClientRect();
    return (element: Element) => {
      const box = element.getBoundingClientRect();
      return new DOMRect(box.x, box.y - (pinned?.top ?? 0), box.width, box.height);
    };
  };

  const find = (x: number, y: number) => {
    let best = -1;
    let nearest = 14;
    for (const [index, spot] of spots.entries()) {
      const half = spot.size / 2;
      const across = Math.max(0, Math.abs(spot.x + half - x) - half);
      const down = Math.max(0, Math.abs(spot.y + half - y) - half);
      const away = Math.hypot(across, down);
      if (away < nearest) {
        best = index;
        nearest = away;
      }
    }
    return best;
  };

  const point = () => {
    const next = find(pointer.x, pointer.y);
    if (next === hovered) {
      return;
    }
    hovered = next;
    canvas.classList.toggle("pointing", next >= 0);
    const tile = tiles[next];
    if (tile) {
      say(tile.title, tile.note, tile.color);
    } else {
      hush();
    }
  };

  animate(canvas, ({ context, width, height, delta, now }) => {
    const middle = height / 2;
    const current = sections.find((section) => {
      const box = section.getBoundingClientRect();
      return box.top <= middle && box.bottom > middle;
    });
    if (current && current !== active) {
      active?.classList.remove("on");
      current.classList.add("on");
      active = current;
      changed = now;
    }
    if (!active) {
      return true;
    }
    const box = boxIn(active);
    const since = still ? Number.POSITIVE_INFINITY : now - changed;
    const scene = scenes[active.dataset.scene as SceneName];
    const { spots: targets, cursor } = scene(active, { width, height, since, box });

    for (const [index, spot] of spots.entries()) {
      const target = targets[index];
      if (!target) {
        continue;
      }
      const pull = still ? 1 : 1 - Math.exp(-delta * (0.0052 + noise(index, 7) * 0.0055));
      spot.x += (target.x - spot.x) * pull;
      spot.y += (target.y - spot.y) * pull;
      spot.size += (target.size - spot.size) * pull;
      const away = Math.hypot(
        spot.x + spot.size / 2 - pointer.x,
        spot.y + spot.size / 2 - pointer.y,
      );
      const goal = index === hovered ? 1 : clamp(1 - away / reach) * 0.5;
      spot.lift += (goal - spot.lift) * (still ? 1 : 1 - Math.exp(-delta * 0.014));
    }
    point();

    const showing = leaving || active.dataset.open || "";
    if (showing) {
      opening(showing);
    }
    const hidden = new Set<number>();
    for (const [href, item] of openings) {
      const direction = href === showing && item.picture ? 1 : -1.7;
      const speed = href === leaving ? 520 : 1500;
      item.progress = still
        ? Number(href === showing && Boolean(item.picture))
        : clamp(item.progress + (direction * delta) / speed);
      if (item.progress > 0) {
        hidden.add(item.index);
      }
    }

    const paint = (index: number) => {
      const spot = spots[index];
      const tile = tiles[index];
      if (!(spot && tile) || hidden.has(index)) {
        return;
      }
      const grow = spot.lift > 0.5 ? (spot.lift - 0.5) * Math.max(52, spot.size * 1.6) : 0;
      const gap = spot.size > 9 ? 1.5 : 0.75;
      const x = spot.x - grow / 2 + gap / 2;
      const y = spot.y - grow / 2 + gap / 2;
      const size = spot.size + grow - gap;
      context.fillStyle = tile.color;
      context.fillRect(x, y, size, size);
      if (tile.image && spot.lift > 0.03 && thumbnails.complete) {
        context.globalAlpha = clamp(spot.lift * 3);
        drawThumbnail(context, thumbnails, index, [x, y, size]);
        context.globalAlpha = 1;
      }
    };
    for (const index of tiles.keys()) {
      if (index !== hovered) {
        paint(index);
      }
    }
    paint(hovered);

    for (const [href, item] of openings) {
      const spot = spots[item.index];
      if (!(item.picture && spot && item.progress > 0)) {
        continue;
      }
      const slot = sections.find((section) => section.dataset.open === href);
      const frame = slot?.querySelector("[data-slot]")?.getBoundingClientRect();
      const wide = Math.min(width * 0.8, height * 1.1);
      const goal: Box =
        frame && href !== leaving
          ? [frame.x, frame.y, frame.width, frame.height]
          : [(width - wide) / 2, (height - wide / 1.6) / 2, wide, wide / 1.6];
      const home: Box = [spot.x, spot.y, spot.size, spot.size];
      const place = blend(home, goal, ease(clamp(item.progress / 0.5)));
      drawPicture(context, item.picture, place, clamp((item.progress - 0.22) / 0.78));
    }

    if (cursor && (still || Math.floor(now / 560) % 2 === 0)) {
      context.strokeStyle = "#17191c";
      context.lineWidth = 2;
      context.strokeRect(cursor.x + 2, cursor.y + 2, cursor.size - 4, cursor.size - 4);
    }
    return true;
  });

  document.addEventListener(
    "pointermove",
    (event) => {
      const covered = (event.target as Element).closest("a, button, header, dialog");
      pointer.x = covered || event.pointerType === "touch" ? -999 : event.clientX;
      pointer.y = event.clientY;
    },
    { passive: true },
  );
  document.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a, button, header, dialog")) {
      return;
    }
    const tile = tiles[find(event.clientX, event.clientY)];
    if (!tile) {
      hush();
      return;
    }
    say(tile.title, tile.note, tile.color);
    if (!tile.image || still) {
      location.href = tile.href;
      return;
    }
    leaving = tile.href;
    opening(tile.href);
    setTimeout(() => {
      location.href = tile.href;
    }, 760);
  });
  document.addEventListener("focusin", (event) => {
    const section = (event.target as Element).closest<HTMLElement>("[data-scene]");
    if (section && section !== active) {
      scrollTo({ top: section.offsetTop, behavior: "instant" });
    }
  });
  addEventListener("pageshow", () => {
    leaving = "";
  });
}

const field = document.querySelector<HTMLCanvasElement>(".field");
if (field) {
  loadTiles().then((tiles) => startField(field, tiles));
}
