export function rounded(value: number): string {
  if (value < 10) {
    return String(value);
  }
  const step = Math.max(10, 10 ** (String(value).length - 2));
  const floor = Math.floor(value / step) * step;
  return `${floor.toLocaleString("en-US")}${floor < value ? "+" : ""}`;
}
