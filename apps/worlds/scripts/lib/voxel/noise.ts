export type Rgb = readonly [number, number, number];

export function hash(x: number, y: number, z = 0): number {
  let value =
    Math.imul(x | 0, 374_761_393) ^ Math.imul(y | 0, 668_265_263) ^ Math.imul(z | 0, 2_147_483_647);
  value = Math.imul(value ^ (value >>> 13), 1_274_126_177);
  value ^= value >>> 16;
  return (value >>> 0) / 4_294_967_296;
}

function mix(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

export function clamp(value: number, low = 0, high = 1): number {
  return Math.min(high, Math.max(low, value));
}

export function smooth(from: number, to: number, value: number): number {
  const amount = clamp((value - from) / (to - from));
  return amount * amount * (3 - 2 * amount);
}

export function noise(x: number, y: number, seed = 0): number {
  const left = Math.floor(x);
  const top = Math.floor(y);
  const u = smooth(0, 1, x - left);
  const v = smooth(0, 1, y - top);
  return mix(
    mix(hash(left, top, seed), hash(left + 1, top, seed), u),
    mix(hash(left, top + 1, seed), hash(left + 1, top + 1, seed), u),
    v,
  );
}

export function layered(x: number, y: number, seed = 0): number {
  return (
    noise(x, y, seed) * 0.55 +
    noise(x * 2.1, y * 2.1, seed + 7) * 0.3 +
    noise(x * 4.3, y * 4.3, seed + 13) * 0.15
  );
}

export function random(seed: number): () => number {
  let index = 0;
  return () => hash(seed, index++, 91);
}

export function rgb(hex: string): Rgb {
  const value = Number.parseInt(hex, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}
