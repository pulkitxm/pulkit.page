import type { Spot } from "./board.ts";
import { type Cell, setLetters } from "./glyphs.ts";
import { noise } from "./noise.ts";
import { ramp } from "./surface.ts";
import type { Tile } from "./tiles.ts";

export interface View {
  width: number;
  height: number;
  since: number;
  box: (element: Element) => DOMRect;
}

interface Arrangement {
  spots: Spot[];
  cursor?: Spot;
}

type Scene = (section: HTMLElement, view: View) => Arrangement;

function floor(index: number, count: number, { width, height }: View): Spot {
  const size = width > 700 ? 20 : 13;
  const columns = Math.floor(width / size);
  const rows = Math.ceil(count / columns);
  const step = width / columns;
  return {
    x: (index % columns) * step,
    y: height - (rows - Math.floor(index / columns)) * step,
    size: step,
  };
}

function lettersIn(slot: DOMRect, lines: readonly string[], detail: number) {
  const lettering = setLetters(lines, detail);
  const size = Math.min(slot.width / lettering.columns, slot.height / lettering.rows);
  const place = ({ x, y }: { x: number; y: number }): Spot => ({
    x: slot.left + x * size,
    y: slot.top + (slot.height - lettering.rows * size) / 2 + y * size,
    size,
  });
  return { ...lettering, place, size };
}

function leftToRight(cells: readonly Cell[]): Cell[] {
  return [...cells].sort((left, right) => left.x - right.x || left.y - right.y);
}

export function fly(from: readonly Spot[], to: readonly Spot[], share: number): readonly Spot[] {
  if (share === 0) {
    return from;
  }
  return from.map((start, index) => {
    const end = to[index] ?? start;
    const leaves = noise(index, 6) * 0.55;
    const along = ramp(share, leaves, leaves + 0.45);
    const eased = along * (0.4 + along * (1.8 - 1.2 * along));
    return {
      x: start.x + (end.x - start.x) * eased,
      y: start.y + (end.y - start.y) * eased,
      size: start.size + (end.size - start.size) * eased,
    };
  });
}

export function createScenes(tiles: readonly Tile[], order: readonly number[]) {
  const count = tiles.length;

  const onFloor = (view: View) => {
    const spots: Spot[] = [];
    for (const [place, index] of order.entries()) {
      spots[index] = floor(place, count, view);
    }
    return spots;
  };

  const settle = (spots: Spot[], view: View) => {
    const spare = order.filter((index) => !spots[index]);
    for (const [at, index] of spare.entries()) {
      spots[index] = floor(at, spare.length, view);
    }
    return spots;
  };

  const spell =
    (wide: readonly string[], narrow: readonly string[], dotted: boolean): Scene =>
    (section, view) => {
      const slot = view.box(section.querySelector("[data-slot]") ?? section);
      const { cells, end, place } = lettersIn(slot, view.width > 700 ? wide : narrow, 2);
      const spots: Spot[] = [];
      const sorted = leftToRight(cells);
      const used = dotted ? order : order.slice(-sorted.length);
      for (const [at, index] of used.entries()) {
        const cell = sorted[at];
        if (cell) {
          spots[index] = place(cell);
        } else if (dotted && at === sorted.length) {
          spots[index] = place(end);
        }
      }
      return { spots: settle(spots, view) };
    };
  const name = spell(["pulkit"], ["pul", "kit"], true);
  const tokens = spell(["400"], ["400"], false);

  const feature: Scene = (_section, view) => ({
    spots: onFloor(view).map((spot, index) => ({
      ...spot,
      y: spot.y + view.height * (0.16 + noise(index, 5) * 0.2),
    })),
  });

  const activity: Scene = (_section, view) => {
    const spots: Spot[] = [];
    for (const [place, index] of order.entries()) {
      spots[index] = {
        x: ((place + 0.5) / count) * view.width,
        y: noise(index, 4) * view.height,
        size: 0,
      };
    }
    return { spots };
  };

  const notes: Scene = (section, view) => {
    const spots = onFloor(view);
    for (const slot of section.querySelectorAll<HTMLElement>("[data-tile]")) {
      const index = tiles.findIndex((tile) => tile.href === slot.dataset.tile);
      const box = view.box(slot);
      if (index >= 0) {
        spots[index] = { x: box.left, y: box.top, size: box.width };
      }
    }
    return { spots };
  };

  const handle: Scene = (section, view) => {
    const slot = view.box(section.querySelector("[data-slot]") ?? section);
    const wide = view.width > 700;
    const final = lettersIn(slot, wide ? ["@puulkit"] : ["@puul", "kit"], 1);
    const before = lettersIn(slot, wide ? ["pulkit"] : ["pul", "kit"], 1);
    const start = new Map<string, Spot[]>();
    const inset = wide ? ((final.columns - before.columns) * final.size) / 2 : 0;
    for (const cell of before.cells) {
      const spots = start.get(cell.letter) ?? [];
      const { x, y } = final.place(cell);
      spots.push({ x: x + inset, y, size: final.size });
      start.set(cell.letter, spots);
    }
    const sorted = leftToRight(final.cells);
    const used = new Map<string, number>();
    const spots: Spot[] = [];
    for (const [at, cell] of sorted.entries()) {
      const index = order[Math.floor((at / sorted.length) * count)] ?? 0;
      const target = final.place(cell);
      const turn = used.get(cell.letter) ?? 0;
      used.set(cell.letter, turn + 1);
      const same = before.cells.filter(({ letter }) => letter === cell.letter);
      const from = leftToRight(same)[turn];
      const arrives = cell.letter === "u1" ? 1500 : 2100;
      if (from) {
        const early = start.get(cell.letter)?.[same.indexOf(from)];
        spots[index] = view.since > 1100 ? target : (early ?? target);
      } else if (view.since > arrives + noise(cell.x, cell.y) * 240) {
        spots[index] = target;
      } else if (cell.letter === "u1") {
        spots[index] = { ...target, y: target.y - view.height * 0.8 };
      } else {
        spots[index] = { ...target, x: target.x - view.width * 0.4 };
      }
    }
    settle(spots, view);
    return { spots, ...(view.since > 2600 && { cursor: final.place(final.end) }) };
  };

  return { name, tokens, feature, activity, notes, handle } satisfies Record<string, Scene>;
}

export type SceneName = keyof ReturnType<typeof createScenes>;
