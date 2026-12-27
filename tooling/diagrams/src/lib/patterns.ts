import type { Box } from "./geometry.ts";
import type { Sketch } from "./sketch.ts";
import { type Level, theme } from "./theme.ts";

interface Part {
  label: string;
  note?: string;
  level?: Level;
  faded?: boolean;
}

export function steps(s: Sketch, lines: readonly string[]): void {
  const boxes = lines.map((line, index) =>
    s.box(0, index * 82, 480, 52, line, {
      level: index === lines.length - 1 ? 4 : 0,
      size: 20,
    }),
  );
  for (const [index, box] of boxes.entries()) {
    const next = boxes[index + 1];
    if (next) {
      s.wire(box.port("bottom"), next.port("top"), { hot: index === boxes.length - 2 });
    }
  }
}

export function pairs(s: Sketch, rows: readonly (readonly [Part, Part])[], label?: string): void {
  for (const [index, [from, to]] of rows.entries()) {
    const y = index * 88;
    const left = s.box(0, y, 250, 64, from.label, { ...from });
    const right = s.box(430, y, 250, 64, to.label, { level: 3, ...to });
    s.wire(left.port("right"), right.port("left"), { hot: true, ...(label && { label }) });
  }
}

export function row(s: Sketch, parts: readonly Part[], label?: string): Box[] {
  const gap = 70;
  const width = (680 - gap * (parts.length - 1)) / parts.length;
  const boxes = parts.map((part, index) =>
    s.box(index * (width + gap), 0, width, 80, part.label, { ...part }),
  );
  for (const [index, box] of boxes.entries()) {
    const next = boxes[index + 1];
    if (next) {
      s.wire(box.port("right"), next.port("left"), {
        hot: true,
        ...(label && index === 0 && { label }),
      });
    }
  }
  return boxes;
}

export function tree(s: Sketch, top: Part, parts: readonly Part[], y = 0): Box[] {
  const gap = 34;
  const width = Math.min(204, (680 - gap * (parts.length - 1)) / parts.length);
  const span = width * parts.length + gap * (parts.length - 1);
  const hub = s.box(240, y, 200, 76, top.label, { level: 3, ...top });
  const boxes = parts.map((part, index) =>
    s.box(340 - span / 2 + index * (width + gap), y + 156, width, 76, part.label, { ...part }),
  );
  s.fan(
    hub,
    "bottom",
    boxes,
    boxes.map((_, index) => ({ hot: !parts[index]?.faded, bend: 0.5 })),
  );
  return boxes;
}

export function frames(s: Sketch, y: number, label: string, positions: readonly number[]): void {
  s.text(0, y + 30, label, { anchor: "start" });
  for (const [index, position] of positions.entries()) {
    s.shape(150 + position * 520, y, 8, 60, index === positions.length - 1 ? 5 : 3);
  }
}

export function point(s: Sketch, x: number, y: number, label: string): void {
  s.path(
    [
      { x, y: y + 36 },
      { x, y: y + 6 },
    ],
    theme.accent,
  );
  s.text(Math.min(x, 640), y + 56, label);
}
