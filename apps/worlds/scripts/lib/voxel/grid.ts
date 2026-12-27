import { hash, type Rgb, rgb } from "./noise.ts";

export const kinds = {
  solid: 0,
  water: 1,
  fall: 2,
  glow: 3,
  orbit: 4,
  bob: 5,
  lid: 6,
  orbitGlow: 7,
  spray: 8,
  bobGlow: 9,
  lidGlow: 10,
} as const;

export type Kind = (typeof kinds)[keyof typeof kinds];

export interface Material {
  color: Rgb;
  alternate: Rgb;
  kind: Kind;
}

export const size = { x: 208, y: 224, z: 208 };
export const origin = { x: 104, y: 80, z: 104 };

type Paint = (x: number, y: number, z: number) => number;
type Point = readonly [number, number, number];

export class Grid {
  readonly cells = new Uint8Array(size.x * size.y * size.z);
  private readonly known = new Map<string, number>();
  readonly materials: Material[] = [{ color: [0, 0, 0], alternate: [0, 0, 0], kind: kinds.solid }];

  material(hex: string, alternate = hex, kind: Kind = kinds.solid): number {
    const key = `${hex} ${alternate} ${kind}`;
    const known = this.known.get(key);
    if (known !== undefined) {
      return known;
    }
    this.known.set(key, this.materials.length);
    this.materials.push({ color: rgb(hex), alternate: rgb(alternate), kind });
    return this.materials.length - 1;
  }

  index(x: number, y: number, z: number): number {
    const column = Math.round(x) + origin.x;
    const row = Math.round(y) + origin.y;
    const layer = Math.round(z) + origin.z;
    if (
      column < 1 ||
      row < 1 ||
      layer < 1 ||
      column >= size.x - 1 ||
      row >= size.y - 1 ||
      layer >= size.z - 1
    ) {
      return -1;
    }
    return column + size.x * (layer + size.z * row);
  }

  get(x: number, y: number, z: number): number {
    const index = this.index(x, y, z);
    return index < 0 ? 0 : (this.cells[index] ?? 0);
  }

  set(x: number, y: number, z: number, material: number): void {
    const index = this.index(x, y, z);
    if (index >= 0) {
      this.cells[index] = material;
    }
  }

  fill(from: Point, to: Point, paint: Paint): void {
    for (let y = Math.floor(from[1]); y <= Math.ceil(to[1]); y++) {
      for (let z = Math.floor(from[2]); z <= Math.ceil(to[2]); z++) {
        for (let x = Math.floor(from[0]); x <= Math.ceil(to[0]); x++) {
          const material = paint(x, y, z);
          if (material > 0) {
            this.set(x, y, z, material);
          }
        }
      }
    }
  }

  carve(from: Point, to: Point, test: (x: number, y: number, z: number) => boolean): void {
    for (let y = Math.floor(from[1]); y <= Math.ceil(to[1]); y++) {
      for (let z = Math.floor(from[2]); z <= Math.ceil(to[2]); z++) {
        for (let x = Math.floor(from[0]); x <= Math.ceil(to[0]); x++) {
          if (test(x, y, z)) {
            this.set(x, y, z, 0);
          }
        }
      }
    }
  }

  box(from: Point, to: Point, material: number): void {
    this.fill(from, to, () => material);
  }

  ellipsoid(center: Point, radius: Point, material: number, wobble = 0): void {
    const [cx, cy, cz] = center;
    const [rx, ry, rz] = radius;
    this.fill([cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], (x, y, z) => {
      const reach = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
      return reach <= 1 - wobble * hash(x, y, z) ? material : 0;
    });
  }

  cylinder(
    center: readonly [number, number],
    bottom: number,
    top: number,
    radius: readonly [number, number],
    material: number,
  ): void {
    const [cx, cz] = center;
    const reach = Math.max(...radius);
    this.fill([cx - reach, bottom, cz - reach], [cx + reach, top, cz + reach], (x, y, z) => {
      const progress = top === bottom ? 0 : (y - bottom) / (top - bottom);
      const limit = radius[0] + (radius[1] - radius[0]) * progress;
      return Math.hypot(x - cx, z - cz) <= limit + 0.35 ? material : 0;
    });
  }

  line(from: Point, to: Point, radius: number, material: number, taper = radius): void {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const steps = Math.max(1, Math.ceil(length * 1.4));
    for (let step = 0; step <= steps; step++) {
      const progress = step / steps;
      const x = from[0] + (to[0] - from[0]) * progress;
      const y = from[1] + (to[1] - from[1]) * progress;
      const z = from[2] + (to[2] - from[2]) * progress;
      const reach = radius + (taper - radius) * progress;
      if (reach < 0.8) {
        this.set(x, y, z, material);
      } else {
        this.ellipsoid([x, y, z], [reach, reach, reach], material);
      }
    }
  }
}
