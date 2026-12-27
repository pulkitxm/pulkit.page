import { Grid, kinds } from "../grid.ts";
import { makeLand, makeRiver, plantTree, rolling, scatter } from "../land.ts";
import { hash } from "../noise.ts";

const palettes = [
  ["ff6b4a", "ffd166", "2b1b3d"],
  ["3dd6d0", "f7fff7", "173b57"],
  ["b388ff", "ff8ad8", "24143f"],
  ["ffe066", "f25f5c", "233d4d"],
  ["7ae582", "004e64", "0b2b33"],
  ["f4f1de", "e07a5f", "3d405b"],
] as const;

type Tones = readonly [number, number, number, number];

function art(tones: Tones, style: number, u: number, v: number, w: number, h: number): number {
  const [first, second, back, bar] = tones;
  if (v >= h - 2) {
    return bar;
  }
  if (style === 0) {
    if (Math.hypot(u - w / 2, v - h / 2.4) < h / 3.4) {
      return first;
    }
    return v < h / 4 ? second : back;
  }
  if (style === 1) {
    return v < 3 + Math.abs(Math.sin(u * 0.55)) * (h - 7) ? first : back;
  }
  if (style === 2) {
    if (u >= w / 2.4) {
      return first;
    }
    return v % 3 === 1 ? second : back;
  }
  if (style === 3) {
    return (Math.floor(u / 3) + Math.floor(v / 3)) % 2 ? first : second;
  }
  return Math.abs(v - h / 2 - Math.sin(u / 2) * (h / 4)) < 1.6 ? second : back;
}

export function directory(): Grid {
  const grid = new Grid();
  const stone = grid.material("f3e3c8", "d9bd94");
  const trim = grid.material("c8643c", "e58a55");
  const bar = grid.material("fdf8ee", "ffffff");
  const makeTones = (kind: 3 | 7) =>
    palettes.map(
      ([first, second, back]): Tones => [
        grid.material(first, first, kind),
        grid.material(second, second, kind),
        grid.material(back, back, kind),
        kind === kinds.glow ? bar : grid.material("ffffff", "ffffff", kinds.orbit),
      ],
    );
  const fixed = makeTones(kinds.glow);
  const flying = makeTones(kinds.orbitGlow);
  const path = (z: number) => -26 + Math.sin(z / 18) * 7;
  const land = makeLand(grid, {
    grass: grid.material("e2a64e", "c97f3a"),
    soil: grid.material("b06a3f", "8f4f33"),
    rock: grid.material("8c4b3b", "5b2f33"),
    vine: grid.material("d98b3a", "7fa650"),
    height: rolling(5, 31),
    seed: 9,
  });
  makeRiver(grid, land, {
    water: grid.material("37b8c9", "1d7fa6", kinds.water),
    bank: grid.material("f6e2b0", "e0be80"),
    width: 9,
    path,
    from: 30,
  });
  const tiers = [
    { radius: 54, base: 0, tall: 22, screens: 13 },
    { radius: 41, base: 22, tall: 21, screens: 10 },
    { radius: 29, base: 43, tall: 20, screens: 7 },
    { radius: 17, base: 63, tall: 19, screens: 4 },
  ];
  for (const [level, tier] of tiers.entries()) {
    const { radius, base, tall, screens } = tier;
    grid.fill(
      [-radius - 2, base, -12 - radius],
      [radius + 2, base + tall, radius - 8],
      (x, y, z) => {
        const reach = Math.hypot(x, z + 10);
        if (y >= base + tall - 2) {
          return reach <= radius + 1.5 ? trim : 0;
        }
        return reach <= radius && reach > radius - 5 ? stone : 0;
      },
    );
    grid.cylinder([0, -10], base + tall - 1, base + tall, [radius + 1, radius + 1], trim);
    for (let index = 0; index < screens; index++) {
      const middle = (index / screens) * Math.PI * 2 + level * 0.4;
      const half = 0.8 * (Math.PI / screens);
      const columns = Math.round(half * 2 * radius);
      const rows = tall - 6;
      const tones = fixed[(index * 5 + level) % fixed.length];
      if (!tones) {
        continue;
      }
      for (let u = 0; u <= columns * 1.5; u++) {
        const angle = middle - half + (u / (columns * 1.5)) * half * 2;
        for (let v = 0; v < rows; v++) {
          const paint = art(tones, (index + level * 2) % 5, u / 1.5, v, columns, rows);
          for (const out of [0, 1]) {
            grid.set(
              Math.sin(angle) * (radius + out),
              base + 2 + v,
              -10 + Math.cos(angle) * (radius + out),
              paint,
            );
          }
        }
      }
    }
  }
  const beacon = grid.material("ffd166", "fff3c4", kinds.glow);
  grid.cylinder([0, -10], 82, 92, [11, 3], trim);
  grid.ellipsoid([0, 98, -10], [6, 6, 6], beacon);
  for (let index = 0; index < 7; index++) {
    const angle = (index / 7) * Math.PI * 2;
    const reach = 62 + (index % 3) * 9;
    const x = Math.round(Math.cos(angle) * reach);
    const z = Math.round(Math.sin(angle) * reach);
    const y = 70 + ((index * 17) % 40);
    const tones = flying[index % flying.length];
    if (!tones) {
      continue;
    }
    for (let v = 0; v < 13; v++) {
      for (let u = 0; u < 19; u++) {
        const paint = art(tones, index % 5, u, v, 19, 13);
        const dx = -Math.sin(angle) * (u - 9);
        const dz = Math.cos(angle) * (u - 9);
        grid.set(x + dx, y + v, z + dz, paint);
        grid.set(x + dx + Math.cos(angle), y + v, z + dz + Math.sin(angle), paint);
      }
    }
  }
  const trunk = grid.material("6b3f2c");
  const leaves = grid.material("d9534a", "ffb14e");
  const green = grid.material("6fa650", "a7c957");
  scatter(
    land,
    14,
    110,
    (x, z) => Math.hypot(x, z + 10) > 60 && Math.abs(x - path(z)) > 15,
    (x, y, z, pick) =>
      plantTree(grid, [x, y, z], 3.4 + pick() * 2.6, trunk, hash(x, z) > 0.45 ? leaves : green),
  );
  return grid;
}
