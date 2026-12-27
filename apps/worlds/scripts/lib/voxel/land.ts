import { type Grid, kinds } from "./grid.ts";
import { hash, layered, noise, random, smooth } from "./noise.ts";

interface LandOptions {
  grass: number;
  soil: number;
  rock: number;
  vine: number;
  radius?: number;
  depth?: number;
  seed?: number;
  height?: (x: number, z: number) => number;
  ground?: (x: number, z: number) => number;
}

interface RiverOptions {
  water: number;
  bank: number;
  width: number;
  path: (z: number) => number;
  from: number;
  drop?: number;
}

export interface Land {
  edge: (angle: number) => number;
  inside: (x: number, z: number, margin?: number) => boolean;
  surface: (x: number, z: number) => number;
}

export function makeLand(grid: Grid, options: LandOptions): Land {
  const { radius = 88, depth = 62, seed = 1 } = options;
  const lift = options.height ?? (() => 0);
  const edge = (angle: number) =>
    radius +
    (noise(Math.cos(angle) * 2.4 + 8, Math.sin(angle) * 2.4 + 8, seed) - 0.5) * 20 +
    (noise(Math.cos(angle) * 9 + 30, Math.sin(angle) * 9 + 30, seed) - 0.5) * 7;
  const inside = (x: number, z: number, margin = 0) =>
    Math.hypot(x, z) < edge(Math.atan2(z, x)) - margin;
  const surface = (x: number, z: number) => Math.round(lift(x, z));
  const limit = Math.ceil(radius + 14);
  for (let z = -limit; z <= limit; z++) {
    for (let x = -limit; x <= limit; x++) {
      const reach = Math.hypot(x, z) / edge(Math.atan2(z, x));
      if (reach >= 1) {
        continue;
      }
      const top = surface(x, z);
      const ridge = Math.abs(noise(x / 11, z / 11, seed + 3) - 0.5) * 2;
      const hang = (1 - reach ** 2.2) ** 0.72;
      const bottom = Math.round(-(6 + depth * hang * (0.5 + 0.62 * (1 - ridge)) + hash(x, z) * 3));
      for (let y = bottom; y <= top; y++) {
        const under = top - y;
        const soft = 5 + noise(x / 5, z / 5, seed) * 6;
        if (under < 2) {
          grid.set(x, y, z, options.ground?.(x, z) || options.grass);
        } else {
          grid.set(x, y, z, under < soft ? options.soil : options.rock);
        }
      }
    }
  }
  const pick = random(seed + 50);
  for (let strand = 0; strand < 150; strand++) {
    const angle = pick() * Math.PI * 2;
    const reach = edge(angle) - 0.4;
    const x = Math.cos(angle) * reach;
    const z = Math.sin(angle) * reach;
    const length = 5 + pick() ** 2 * 22;
    for (let y = 0; y < length; y++) {
      grid.set(x + Math.sin(y / 3 + strand) * 0.7, surface(x, z) - y, z, options.vine);
    }
  }
  return { edge, inside, surface };
}

export function makeRiver(grid: Grid, land: Land, options: RiverOptions): void {
  const { path, width, water, bank, from, drop = 58 } = options;
  const fall = grid.material("e8fbff", "4fb7e8", kinds.fall);
  const spray = grid.material("f4feff", "9adcf5", kinds.spray);
  let mouth = from;
  for (let z = from; z < 104; z++) {
    const middle = path(z);
    if (!land.inside(middle, z)) {
      mouth = z;
      break;
    }
  }
  const middle = path(mouth);
  for (let z = from; z <= mouth + 2; z++) {
    const course = path(z);
    const half = width * smooth(from - 1, from + 14, z) + 1.5;
    for (let x = Math.floor(course - half - 4); x <= course + half + 4; x++) {
      const away = Math.abs(x - course);
      const top = land.surface(x, z);
      if (!land.inside(x, z, -1) && z < mouth) {
        continue;
      }
      if (away <= half) {
        for (let y = top; y > top - 2; y--) {
          grid.set(x, y, z, 0);
        }
        grid.set(x, top - 2, z, water);
        grid.set(x, top - 3, z, water);
      } else if (away <= half + 1.5 + hash(x, z) * 2 && grid.get(x, top, z)) {
        grid.set(x, top, z, bank);
      }
    }
  }
  const half = Math.round(width + 1);
  const start = land.surface(middle, mouth - 3) - 2;
  for (let x = Math.round(middle) - half; x <= middle + half; x++) {
    for (let y = start; y > start - drop; y--) {
      const down = start - y;
      const out = mouth + 2 + Math.min(4, Math.sqrt(down) * 1.1);
      if (down < drop - 10 || hash(x, y) > (down - drop + 10) / 11) {
        grid.set(x, y, out, fall);
        if (hash(x, y, 4) > 0.5) {
          grid.set(x, y, out + 1, fall);
        }
      }
    }
  }
  const pick = random(77);
  for (let drops = 0; drops < 190; drops++) {
    const spread = pick() ** 0.6 * (half + 13);
    grid.set(
      middle + Math.cos(drops * 2.4) * spread,
      start - drop + 8 - pick() * 17,
      mouth + 6 + Math.sin(drops * 2.4) * spread * 0.6,
      spray,
    );
  }
}

export function plantTree(
  grid: Grid,
  spot: readonly [number, number, number],
  scale: number,
  trunk: number,
  leaves: number,
): void {
  const [x, y, z] = spot;
  grid.line([x, y, z], [x, y + scale * 1.5, z], Math.max(0.8, scale * 0.2), trunk);
  grid.ellipsoid([x, y + scale * 2, z], [scale, scale * 0.85, scale], leaves, 0.3);
  grid.ellipsoid(
    [x + scale * 0.5, y + scale * 1.6, z + scale * 0.3],
    [scale * 0.7, scale * 0.6, scale * 0.7],
    leaves,
    0.3,
  );
}

export function plantPine(
  grid: Grid,
  spot: readonly [number, number, number],
  scale: number,
  leaves: number,
  snow: number,
): void {
  const [x, y, z] = spot;
  for (let tier = 0; tier < 3; tier++) {
    const base = y + 2 + tier * scale * 0.75;
    const reach = scale * (0.72 - tier * 0.18);
    grid.cylinder([x, z], base, base + scale, [reach, 0.4], leaves);
    grid.fill([x - reach, base, z - reach], [x + reach, base + 1, z + reach], (px, _py, pz) =>
      Math.abs(Math.hypot(px - x, pz - z) - reach) < 0.8 && hash(px, pz, tier) > 0.4 ? snow : 0,
    );
  }
}

export function scatter(
  land: Land,
  seed: number,
  count: number,
  allowed: (x: number, z: number) => boolean,
  place: (x: number, y: number, z: number, pick: () => number) => void,
): void {
  const pick = random(seed);
  for (let index = 0; index < count; index++) {
    const angle = pick() * Math.PI * 2;
    const reach = Math.sqrt(pick()) * 86;
    const x = Math.round(Math.cos(angle) * reach);
    const z = Math.round(Math.sin(angle) * reach);
    if (land.inside(x, z, 5) && allowed(x, z)) {
      place(x, land.surface(x, z), z, pick);
    }
  }
}

export function rolling(amount: number, seed: number): (x: number, z: number) => number {
  return (x, z) => layered(x / 26, z / 26, seed) * amount - amount / 2;
}
