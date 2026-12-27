export interface Port {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

export interface Point {
  x: number;
  y: number;
}

export type Side = "left" | "right" | "top" | "bottom";

export const arrowLength = 12;
const arrowSpread = 7;
const square = 6;
const squarePitch = 12;

export class Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;

  constructor(x: number, y: number, w: number, h: number) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
  }

  port(side: Side, along = 0.5): Port {
    if (side === "left" || side === "right") {
      const right = side === "right";
      return {
        x: right ? this.x + this.w : this.x,
        y: this.y + this.h * along,
        dx: right ? 1 : -1,
        dy: 0,
      };
    }
    const bottom = side === "bottom";
    return {
      x: this.x + this.w * along,
      y: bottom ? this.y + this.h : this.y,
      dx: 0,
      dy: bottom ? 1 : -1,
    };
  }

  get cx(): number {
    return this.x + this.w / 2;
  }

  get cy(): number {
    return this.y + this.h / 2;
  }
}

export function route(from: Port, to: Port, bend: number): Point[] {
  if (from.x === to.x || from.y === to.y) {
    return [from, to];
  }
  if (from.dx !== 0 && to.dx !== 0) {
    const x = from.x + (to.x - from.x) * bend;
    return [from, { x, y: from.y }, { x, y: to.y }, to];
  }
  if (from.dy !== 0 && to.dy !== 0) {
    const y = from.y + (to.y - from.y) * bend;
    return [from, { x: from.x, y }, { x: to.x, y }, to];
  }
  return [from, from.dx === 0 ? { x: from.x, y: to.y } : { x: to.x, y: from.y }, to];
}

export function toward(from: Point, to: Point, distance: number): Point {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return {
    x: from.x + ((to.x - from.x) / length) * distance,
    y: from.y + ((to.y - from.y) / length) * distance,
  };
}

export function arrow(tip: Point, tail: Point, color: string): string {
  const base = toward(tip, tail, arrowLength);
  const nx = ((tip.y - base.y) / arrowLength) * arrowSpread;
  const ny = ((base.x - tip.x) / arrowLength) * arrowSpread;
  return `<path fill="${color}" d="M${tip.x} ${tip.y}L${base.x + nx} ${base.y + ny}L${base.x - nx} ${base.y - ny}z"/>`;
}

export function squares(points: readonly Point[], color: string): string {
  const marks: string[] = [];
  let carry = squarePitch / 2;
  for (const [index, start] of points.entries()) {
    const end = points[index + 1];
    if (!end) {
      break;
    }
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    let at = carry;
    for (; at < length; at += squarePitch) {
      const spot = toward(start, end, at);
      marks.push(
        `<rect x="${spot.x - square / 2}" y="${spot.y - square / 2}" width="${square}" height="${square}" fill="${color}"/>`,
      );
    }
    carry = at - length;
  }
  return marks.join("");
}
