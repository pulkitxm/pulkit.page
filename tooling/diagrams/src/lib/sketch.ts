import {
  arrow,
  arrowLength,
  Box,
  type Point,
  type Port,
  route,
  type Side,
  squares,
  toward,
} from "./geometry.ts";
import { canvas, fill, ink, type Level, theme, type } from "./theme.ts";

interface TextOptions {
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  weight?: number;
  font?: "sans" | "pixel" | "mono";
  within?: Box;
}

interface BoxOptions {
  level?: Level;
  note?: string;
  size?: number;
  font?: "sans" | "pixel" | "mono";
  faded?: boolean;
  hollow?: boolean;
  round?: number;
}

interface WireOptions {
  label?: string;
  hot?: boolean;
  run?: boolean;
  both?: boolean;
  broken?: boolean;
  bend?: number;
  side?: Side;
}

interface Message {
  from: number;
  to: number;
  text: string;
  hot?: boolean;
  run?: boolean;
}

export type Draw = (sketch: Sketch) => void;

export interface Motion {
  frames: number;
  delay: number;
  draw: (sketch: Sketch, progress: number) => void;
}

export type Drawings = Readonly<Record<string, Draw | Motion>>;

const panelRadius = 14;
const pillRadius = 32;

function escapeText(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function short(drawings: Readonly<Record<string, Draw>>): Record<string, Draw> {
  return Object.fromEntries(
    Object.entries(drawings).map(([name, draw]) => [
      name,
      (sketch: Sketch) => {
        sketch.heights = canvas.shortHeights;
        draw(sketch);
      },
    ]),
  );
}

export class Sketch {
  heights: readonly number[] = canvas.heights;
  private readonly panels: string[] = [];
  private readonly wires: string[] = [];
  private readonly shapes: string[] = [];
  private readonly words: string[] = [];

  group(x: number, y: number, w: number, h: number, title?: string): Box {
    this.panels.push(
      `<rect data-group x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${theme.raised}"/>`,
    );
    const box = new Box(x, y, w, h);
    if (title) {
      this.text(box.cx, y + 28, title, { size: type.small, color: theme.soft, within: box });
    }
    return box;
  }

  box(x: number, y: number, w: number, h: number, label: string, options: BoxOptions = {}): Box {
    const level = options.level ?? 0;
    const box = new Box(x, y, w, h);
    const quiet = options.faded || options.hollow;
    const surface = quiet ? theme[options.hollow ? "ground" : "raised"] : fill(level);
    const color = quiet ? theme.soft : ink(level);
    this.shapes.push(
      `<rect data-box x="${x}" y="${y}" width="${w}" height="${h}" rx="${options.round ?? panelRadius}" fill="${surface}"/>`,
    );
    const size = options.size ?? type.label;
    const middle = options.note ? box.cy - 13 : box.cy;
    if (label) {
      this.text(box.cx, middle, label, { size, color, within: box, font: options.font ?? "sans" });
    }
    if (options.note) {
      this.text(box.cx, box.cy + 15, options.note, {
        size: type.small,
        color: level > 0 || quiet ? color : theme.soft,
        weight: 450,
        within: box,
      });
    }
    return box;
  }

  pill(x: number, y: number, w: number, label: string, options: BoxOptions = {}): Box {
    return this.box(x, y, w, 56, label, { round: pillRadius, ...options });
  }

  shape(x: number, y: number, w: number, h: number, level: Level): void {
    this.shapes.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill(level)}"/>`);
  }

  tile(x: number, y: number, size: number, level: Level, label = "", height = size): Box {
    const box = new Box(x, y, size, height);
    this.shapes.push(
      `<rect data-box x="${x}" y="${y}" width="${size}" height="${height}" fill="${fill(level)}"/>`,
    );
    if (label) {
      this.text(box.cx, box.cy, label, { size: type.small, color: ink(level), within: box });
    }
    return box;
  }

  tiles(
    x: number,
    y: number,
    size: number,
    levels: readonly (readonly Level[])[],
    labels: readonly (readonly string[])[] = [],
  ): Box {
    const pitch = size + Math.max(2, Math.round(size * 0.08));
    for (const [row, line] of levels.entries()) {
      for (const [column, level] of line.entries()) {
        this.tile(x + column * pitch, y + row * pitch, size, level, labels[row]?.[column]);
      }
    }
    const columns = Math.max(...levels.map((line) => line.length));
    return new Box(x, y, columns * pitch - (pitch - size), levels.length * pitch - (pitch - size));
  }

  queue(
    x: number,
    y: number,
    size: number,
    levels: readonly Level[],
    labels: readonly string[] = [],
  ): Box {
    const pitch = size + Math.max(2, Math.round(size * 0.08));
    const box = new Box(x, y, levels.length * pitch - (pitch - size) + 24, size + 24);
    this.panels.push(
      `<rect data-group x="${x}" y="${y}" width="${box.w}" height="${box.h}" rx="${panelRadius}" fill="${theme.raised}"/>`,
    );
    this.tiles(x + 12, y + 12, size, [levels], [labels]);
    return box;
  }

  store(
    x: number,
    y: number,
    w: number,
    label: string,
    levels: readonly (readonly Level[])[],
    note?: string,
  ): Box {
    const columns = Math.max(...levels.map((line) => line.length));
    const pitch = (w - 32) / columns;
    const gap = Math.max(2, Math.round(pitch * 0.08));
    const size = pitch - gap;
    const head = note ? 76 : 50;
    const h = head + levels.length * pitch - gap + 16;
    const box = new Box(x, y, w, h);
    this.shapes.push(
      `<rect data-box x="${x}" y="${y}" width="${w}" height="${h}" rx="${panelRadius}" fill="${theme.lifted}"/>`,
    );
    this.text(box.cx, y + 27, label, { within: box });
    if (note) {
      this.text(box.cx, y + 54, note, {
        size: type.small,
        color: theme.soft,
        weight: 450,
        within: box,
      });
    }
    for (const [row, line] of levels.entries()) {
      for (const [column, level] of line.entries()) {
        const surface = level === 0 ? theme.raised : fill(level);
        this.shapes.push(
          `<rect x="${x + 16 + gap / 2 + column * pitch}" y="${y + head + row * pitch}" width="${size}" height="${size}" fill="${surface}"/>`,
        );
      }
    }
    return box;
  }

  text(x: number, y: number, content: string, options: TextOptions = {}): void {
    const {
      size = type.label,
      color = theme.text,
      anchor = "middle",
      font = "sans",
      within,
    } = options;
    const weight = font === "pixel" ? 500 : (options.weight ?? 560);
    const owner = within ? ` data-within="${within.x} ${within.y} ${within.w} ${within.h}"` : "";
    this.words.push(
      `<text class="${font}" x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}" dominant-baseline="central"${owner}>${escapeText(content)}</text>`,
    );
  }

  title(x: number, y: number, content: string, anchor: "start" | "middle" = "middle"): void {
    this.text(x, y, content, { size: type.title, font: "pixel", anchor });
  }

  note(x: number, y: number, content: string, anchor: "start" | "middle" | "end" = "middle"): void {
    this.text(x, y, content, { size: type.small, color: theme.soft, weight: 450, anchor });
  }

  wire(from: Port, to: Port, options: WireOptions = {}): void {
    const color = options.hot ? theme.accent : theme.soft;
    const start = { ...from, x: from.x + from.dx * 6, y: from.y + from.dy * 6 };
    const end = { ...to, x: to.x + to.dx * 6, y: to.y + to.dy * 6 };
    const path = route(start, end, options.bend ?? 0.5);
    this.path(path, color, options);
  }

  fan(
    hub: Box,
    side: Side,
    targets: readonly Box[],
    options: readonly WireOptions[],
    into = false,
  ): void {
    const facing = { left: "right", right: "left", top: "bottom", bottom: "top" } as const;
    const middle = (targets.length - 1) / 2;
    for (const [index, target] of targets.entries()) {
      const port = hub.port(side, (index + 1) / (targets.length + 1));
      const end = target.port(facing[side]);
      const flat = port.dx !== 0;
      if (flat && Math.abs(port.y - end.y) < 14) {
        port.y = end.y;
      }
      if (!flat && Math.abs(port.x - end.x) < 14) {
        port.x = end.x;
      }
      const reach = middle === 0 ? 0 : Math.abs(index - middle) / middle;
      const bend = 0.7 - 0.35 * reach;
      const style = { bend: into ? 1 - bend : bend, ...options[index] };
      if (into) {
        this.wire(end, port, style);
      } else {
        this.wire(port, end, style);
      }
    }
  }

  path(points: readonly Point[], color: string, options: WireOptions = {}): void {
    const first = points[0];
    const second = points[1];
    const last = points.at(-1);
    const before = points.at(-2);
    if (!(first && second && last && before)) {
      throw new Error("A wire needs two points");
    }
    const segments = points.map((point) => `${point.x},${point.y}`).join(" ");
    if (options.broken) {
      const stop = toward(
        first,
        second,
        Math.hypot(second.x - first.x, second.y - first.y) / 2 - 6,
      );
      this.wires.push(
        `<g data-wire="${first.x},${first.y} ${stop.x},${stop.y}">${squares([first, stop], color)}</g>`,
      );
      this.cross(toward(first, second, Math.hypot(second.x - first.x, second.y - first.y) / 2 + 8));
      return;
    }
    const tip = toward(last, before, arrowLength - 2);
    const tail = options.both ? toward(first, second, arrowLength - 2) : first;
    const line = [tail, ...points.slice(1, -1), tip];
    const body = options.run
      ? squares(line, color)
      : `<polyline points="${line.map((point) => `${point.x},${point.y}`).join(" ")}" fill="none" stroke="${color}" stroke-width="2"/>`;
    this.wires.push(
      `<g data-wire="${segments}">${body}${arrow(last, before, color)}${options.both ? arrow(first, second, color) : ""}</g>`,
    );
    if (options.label) {
      this.label(points, options.label, options.side, options.hot);
    }
  }

  cross(at: Point): void {
    for (const [row, line] of ["1...1", ".1.1.", "..1..", ".1.1.", "1...1"].entries()) {
      for (const [column, mark] of [...line].entries()) {
        if (mark === "1") {
          this.wires.push(
            `<rect x="${at.x + (column - 2.5) * 5}" y="${at.y + (row - 2.5) * 5}" width="5" height="5" fill="${theme.text}"/>`,
          );
        }
      }
    }
  }

  sequence(actors: readonly string[], messages: readonly Message[], gap = 56, width = 680): void {
    const headWidth = Math.min(180, width / actors.length - 24);
    const span = (width - headWidth) / (actors.length - 1);
    const bottom = 64 + messages.length * gap + 16;
    for (const [index, actor] of actors.entries()) {
      const x = index * span;
      this.box(x, 0, headWidth, 56, actor);
      this.panels.push(
        `<rect x="${x + headWidth / 2 - 4}" y="56" width="8" height="${bottom - 56}" fill="${theme.lifted}"/>`,
      );
    }
    for (const [index, message] of messages.entries()) {
      const y = 64 + (index + 0.72) * gap;
      const direction = Math.sign(message.to - message.from);
      const start = message.from * span + headWidth / 2 + direction * 10;
      const end = message.to * span + headWidth / 2 - direction * 10;
      this.path(
        [
          { x: start, y },
          { x: end, y },
        ],
        message.hot ? theme.accent : theme.soft,
        { ...(message.run && { run: true }) },
      );
      const near = (message.from + direction / 2) * span + headWidth / 2;
      this.text(near, y - 17, message.text, {
        size: type.small,
        color: message.hot ? theme.text : theme.soft,
        weight: 500,
      });
    }
  }

  markup(): string {
    return [...this.panels, ...this.wires, ...this.shapes, ...this.words].join("");
  }

  private label(points: readonly Point[], content: string, side?: Side, hot?: boolean): void {
    let longest: [Point, Point] | undefined;
    let best = -1;
    for (const [index, start] of points.entries()) {
      const end = points[index + 1];
      const matches =
        !(side && end) || (start.y === end.y) === (side === "top" || side === "bottom");
      const length = end && matches ? Math.hypot(end.x - start.x, end.y - start.y) : -1;
      if (end && length > best) {
        best = length;
        longest = [start, end];
      }
    }
    if (!longest) {
      return;
    }
    const x = (longest[0].x + longest[1].x) / 2;
    const y = (longest[0].y + longest[1].y) / 2;
    const flat = longest[0].y === longest[1].y;
    const place = side ?? (flat ? "top" : "right");
    const offsets = {
      top: { x, y: y - 17, anchor: "middle" },
      bottom: { x, y: y + 18, anchor: "middle" },
      left: { x: x - 14, y, anchor: "end" },
      right: { x: x + 14, y, anchor: "start" },
    } as const;
    const spot = offsets[place];
    this.text(spot.x, spot.y, content, {
      size: type.small,
      color: hot ? theme.text : theme.soft,
      weight: 500,
      anchor: spot.anchor,
    });
  }
}
