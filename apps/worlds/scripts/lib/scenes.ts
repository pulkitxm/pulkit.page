import { type Cell, setLetters } from "./glyphs.ts";
import { noise } from "./surface.ts";
import type { Tile } from "./tiles.ts";

export interface Spot {
  x: number;
  y: number;
  size: number;
}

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

export function createScenes(tiles: readonly Tile[], order: readonly number[]) {
  const count = tiles.length;

  const onFloor = (view: View) => {
    const spots: Spot[] = [];
    for (const [place, index] of order.entries()) {
      spots[index] = floor(place, count, view);
    }
    return spots;
  };

  const name: Scene = (section, view) => {
    const slot = view.box(section.querySelector("[data-slot]") ?? section);
    const lines = view.width > 700 ? ["pulkit"] : ["pul", "kit"];
    const { cells, end, place } = lettersIn(slot, lines, 2);
    const spots = onFloor(view);
    const sorted = leftToRight(cells);
    for (const [at, index] of order.entries()) {
      const cell = sorted[at];
      if (cell) {
        spots[index] = place(cell);
      } else if (at === sorted.length) {
        spots[index] = place(end);
      }
    }
    return { spots };
  };

  const feature: Scene = (_section, view) => ({ spots: onFloor(view) });

  const kinds: Scene = (section, view) => {
    const spots = onFloor(view);
    for (const row of section.querySelectorAll<HTMLElement>("[data-pile]")) {
      const box = view.box(row);
      const members = order.filter((index) => tiles[index]?.shelf === row.dataset.pile);
      const most = Number(row.dataset.most);
      const lanes = view.width > 700 ? 2 : 3;
      const size = Math.min(box.height / lanes, box.width / Math.ceil(most / lanes));
      for (const [at, index] of members.entries()) {
        spots[index] = {
          x: box.left + Math.floor(at / lanes) * size,
          y: box.top + (box.height - lanes * size) / 2 + (at % lanes) * size,
          size,
        };
      }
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
      const early = leftToRight(before.cells.filter(({ letter }) => letter === cell.letter));
      const from = early[turn];
      const arrives = cell.letter === "u1" ? 1500 : 2100;
      if (from) {
        const place = before.cells.filter(({ letter }) => letter === cell.letter).indexOf(from);
        spots[index] = view.since > 1100 ? target : (start.get(cell.letter)?.[place] ?? target);
      } else if (view.since > arrives + noise(cell.x, cell.y) * 240) {
        spots[index] = target;
      } else if (cell.letter === "u1") {
        spots[index] = { ...target, y: target.y - view.height * 0.8 };
      } else {
        spots[index] = { ...target, x: target.x - view.width * 0.4 };
      }
    }
    const spare = order.filter((index) => !spots[index]);
    for (const [at, index] of spare.entries()) {
      spots[index] = floor(at, spare.length, view);
    }
    return { spots, ...(view.since > 2600 && { cursor: final.place(final.end) }) };
  };

  return { name, feature, kinds, notes, handle } satisfies Record<string, Scene>;
}

export type SceneName = keyof ReturnType<typeof createScenes>;
