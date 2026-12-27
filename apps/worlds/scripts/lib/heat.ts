type Stop = readonly [at: number, light: number, chroma: number, hue: number];

const ink: readonly Stop[] = [
  [0, 0.76, 0.003, 100],
  [0.4, 0.63, 0.003, 100],
  [0.7, 0.45, 0.003, 100],
  [0.9, 0.29, 0.003, 100],
  [1, 0.17, 0.003, 100],
];
const silver: readonly Stop[] = [
  [0, 0.3, 0.003, 100],
  [0.4, 0.44, 0.003, 100],
  [0.7, 0.66, 0.003, 100],
  [0.9, 0.87, 0.003, 100],
  [1, 0.99, 0.003, 100],
];
const spark: readonly Stop[] = [
  [0, 0.21, 0.003, 100],
  [0.35, 0.34, 0.003, 100],
  [0.62, 0.54, 0.003, 100],
  [0.84, 0.78, 0.003, 100],
  [1, 0.98, 0.003, 100],
];

function blend(stops: readonly Stop[], amount: number): string {
  const next = Math.max(
    1,
    stops.findIndex(([at]) => at >= amount),
  );
  const [from, to] = [stops[next - 1], stops[next]];
  if (!(from && to)) {
    return "gray";
  }
  const share = (amount - from[0]) / (to[0] - from[0]);
  const mix = (part: 1 | 2 | 3) => from[part] + (to[part] - from[part]) * share;
  return `oklch(${mix(1).toFixed(3)} ${mix(2).toFixed(3)} ${mix(3).toFixed(1)})`;
}

export function heat(amount: number, dark: boolean): string {
  return blend(dark ? silver : ink, amount);
}

export function blaze(amount: number, dark: boolean): string {
  return blend(dark ? spark : ink, amount);
}
