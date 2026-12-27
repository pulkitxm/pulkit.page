import { heat } from "./heat.ts";

export function isDark(): boolean {
  const { theme, lightsOff } = document.documentElement.dataset;
  return theme === "dark" || lightsOff !== undefined;
}

export function readColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function createPalette(amounts: readonly number[]): () => readonly string[] {
  const paint = (night: boolean) => amounts.map((amount) => heat(amount, night));
  const [light, dark] = [paint(false), paint(true)];
  return () => (isDark() ? dark : light);
}
