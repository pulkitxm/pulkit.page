type Point = [number, number];

const maxSegment = 10;

function distance(a: Point, b: Point): number {
  return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
}

function along(a: Point, b: Point, amount: number): Point {
  return [a[0] + (b[0] - a[0]) * amount, a[1] + (b[1] - a[1]) * amount];
}

function area(ring: Point[]): number {
  let total = 0;
  let previous = ring.at(-1) ?? [0, 0];
  for (const point of ring) {
    total += previous[1] * point[0] - previous[0] * point[1];
    previous = point;
  }
  return total / 2;
}

function perimeter(ring: Point[]): number {
  let total = 0;
  let previous = ring.at(-1) ?? [0, 0];
  for (const point of ring) {
    total += distance(previous, point);
    previous = point;
  }
  return total;
}

function exactRing(d: string): Point[] | null {
  const ring: Point[] = [];
  const commands = d.match(/[a-z][^a-z]*/gi) ?? [];
  for (const [index, command] of commands.entries()) {
    const letter = command[0] ?? "";
    const values = (command.slice(1).match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? []).map(Number);
    if ((letter === "M" && index) || letter === "Z") {
      break;
    }
    const last = ring.at(-1) ?? [0, 0];
    if (letter === "M" || letter === "L") {
      ring.push([values[0] ?? 0, values[1] ?? 0]);
    } else if (letter === "H") {
      ring.push([values[0] ?? 0, last[1]]);
    } else if (letter === "V") {
      ring.push([last[0], values[0] ?? 0]);
    } else {
      return null;
    }
  }
  return ring.length > 0 ? ring : null;
}

function sampledRing(d: string): Point[] {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  const length = path.getTotalLength();
  const count = Math.max(3, Math.ceil(length / maxSegment));
  return Array.from({ length: count }, (_, i) => {
    const point = path.getPointAtLength((length * i) / count);
    return [point.x, point.y] as Point;
  });
}

function bisect(ring: Point[]): void {
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i] ?? [0, 0];
    let b = (i === ring.length - 1 ? ring[0] : ring[i + 1]) ?? a;
    while (distance(a, b) > maxSegment) {
      b = along(a, b, 0.5);
      ring.splice(i + 1, 0, b);
    }
  }
}

function normalize(d: string): Point[] {
  const exact = exactRing(d);
  const ring = exact ?? sampledRing(d);
  const first = ring[0];
  const last = ring.at(-1);
  if (ring.length > 1 && first && last && distance(first, last) < 1e-9) {
    ring.pop();
  }
  if (area(ring) > 0) {
    ring.reverse();
  }
  if (exact) {
    bisect(ring);
  }
  return ring;
}

function addPoints(ring: Point[], count: number): void {
  const target = ring.length + count;
  const step = perimeter(ring) / count;
  let i = 0;
  let cursor = 0;
  let insertAt = step / 2;
  while (ring.length < target) {
    const a = ring[i] ?? [0, 0];
    const b = ring[(i + 1) % ring.length] ?? a;
    const segment = distance(a, b);
    if (insertAt <= cursor + segment) {
      ring.splice(i + 1, 0, segment ? along(a, b, (insertAt - cursor) / segment) : [a[0], a[1]]);
      insertAt += step;
    } else {
      cursor += segment;
      i += 1;
    }
  }
}

function rotate(ring: Point[], target: Point[]): void {
  let best = 0;
  let min = Number.POSITIVE_INFINITY;
  for (let offset = 0; offset < ring.length; offset += 1) {
    let sum = 0;
    for (const [i, point] of target.entries()) {
      const d = distance(ring[(offset + i) % ring.length] ?? point, point);
      sum += d * d;
    }
    if (sum < min) {
      min = sum;
      best = offset;
    }
  }
  if (best) {
    ring.push(...ring.splice(0, best));
  }
}

export function morph(from: string, to: string): (t: number) => string {
  const a = normalize(from);
  const b = normalize(to);
  const diff = a.length - b.length;
  addPoints(a, diff < 0 ? -diff : 0);
  addPoints(b, diff > 0 ? diff : 0);
  rotate(a, b);
  return (t) => {
    if (t < 1e-4) {
      return from;
    }
    if (1 - t < 1e-4) {
      return to;
    }
    const ring = a.map((point, i) => {
      const other = b[i] ?? point;
      return [point[0] + t * (other[0] - point[0]), point[1] + t * (other[1] - point[1])];
    });
    return `M${ring.join("L")}Z`;
  };
}
