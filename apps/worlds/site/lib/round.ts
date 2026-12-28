export function floored(value: number): string {
  const step = value < 10 ? 1 : Math.max(10, 10 ** (String(Math.floor(value)).length - 2));
  return (Math.floor(value / step) * step).toLocaleString("en-US");
}

export function rounded(value: number): string {
  return value < 10 ? String(value) : `${floored(value)}+`;
}
