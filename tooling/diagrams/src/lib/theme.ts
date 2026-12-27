export const theme = {
  ground: "#0c0c0c",
  raised: "#181818",
  lifted: "#262626",
  text: "#f4f4f2",
  soft: "#a2a29e",
  accent: "#6db6ff",
} as const;

export type Level = 0 | 1 | 2 | 3 | 4 | 5;

const ramp: Readonly<Record<Level, string>> = {
  0: theme.lifted,
  1: "oklch(0.42 0.1 255)",
  2: "oklch(0.57 0.16 252)",
  3: "oklch(0.74 0.14 240)",
  4: "oklch(0.89 0.07 225)",
  5: "oklch(0.97 0.025 215)",
};

export const canvas = {
  width: 760,
  heights: [475, 570],
  shortHeights: [285, 380, 475, 570],
  margin: 40,
  scale: 2,
} as const;

export const type = {
  title: 30,
  label: 22,
  small: 20,
} as const;

export function fill(level: Level): string {
  return ramp[level];
}

export function ink(level: Level): string {
  return level > 2 ? theme.ground : theme.text;
}
