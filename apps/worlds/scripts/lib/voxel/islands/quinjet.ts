import { Grid, kinds } from "../grid.ts";
import { makeLand, plantPine, scatter } from "../land.ts";
import { hash, layered, smooth } from "../noise.ts";

function buildJet(grid: Grid, height: number): void {
  const hull = grid.material("aeb9cc", "7f8ca6", kinds.bob);
  const dark = grid.material("3a445c", "232a3d", kinds.bob);
  const glass = grid.material("38c6ff", "a6ecff", kinds.bobGlow);
  const flame = grid.material("7fe9ff", "ffffff", kinds.bobGlow);
  const red = grid.material("ff5a5f", "ff8a7a", kinds.bobGlow);
  const body = (z: number) => {
    const nose = smooth(66, 22, z);
    const tail = smooth(-52, -20, z);
    return { wide: 3 + 11 * nose * (0.45 + 0.55 * tail), tall: 2 + 9 * nose * (0.6 + 0.4 * tail) };
  };
  grid.fill([-16, height - 12, -52], [16, height + 14, 66], (x, y, z) => {
    const { wide, tall } = body(z);
    const reach = (Math.abs(x) / wide) ** 2.4 + (Math.abs(y - height) / tall) ** 2.2;
    if (reach > 1) {
      return 0;
    }
    if (z > 26 && z < 52 && y > height + 1 && Math.abs(x) < wide * 0.72) {
      return glass;
    }
    return y < height - 3 || (z % 14 === 0 && reach > 0.7) ? dark : hull;
  });
  for (const side of [-1, 1]) {
    grid.fill([-78, height - 4, -50], [78, height + 6, 24], (x, y, z) => {
      const out = side * x;
      if (out < 8 || out > 76) {
        return 0;
      }
      const lead = 20 - out * 0.52;
      const trail = -30 - out * 0.18;
      const droop = height + 1 - out * 0.045;
      if (z > lead || z < trail || Math.abs(y - droop) > 2.4 - out * 0.018) {
        return 0;
      }
      return z > lead - 3 || out > 70 ? dark : hull;
    });
    const engine = side * 36;
    grid.fill([engine - 9, height - 9, -40], [engine + 9, height + 9, 6], (x, y, z) => {
      const reach = Math.hypot(x - engine, y - height + 1);
      if (reach > 8) {
        return 0;
      }
      return reach < 5.6 && (z < -36 || z > 3) ? flame : dark;
    });
    grid.line([side * 11, height + 6, -34], [side * 24, height + 27, -52], 2.4, hull, 1.4);
    grid.box([side * 74 - 1, height - 3, -44], [side * 74 + 1, height + 3, -40], red);
  }
}

export function quinjet(): Grid {
  const grid = new Grid();
  const ice = grid.material("e8f3ff", "b9d3f2");
  const stone = grid.material("6f86ab", "3e4f74");
  const deck = grid.material("39435c", "2b3348");
  const line = grid.material("f4f7ff", "d5deef");
  const height = (x: number, z: number) => {
    const back = smooth(-8, -70, z) * smooth(96, 42, Math.hypot(x, z));
    const peaks = Math.abs(layered(x / 17, z / 17, 5) - 0.5) * 2;
    return back * (74 - peaks * 62) + layered(x / 20, z / 20, 8) * 5 - 2;
  };
  const land = makeLand(grid, {
    grass: ice,
    soil: grid.material("9db8dc", "6d88b4"),
    rock: grid.material("4c5c80", "272f4c"),
    vine: grid.material("d8efff", "8fc4f0"),
    height,
    ground: (x, z) => {
      const slope = Math.abs(height(x + 1, z) - height(x - 1, z));
      return slope > 2.6 || (height(x, z) > 9 && hash(x, z) > 0.8) ? stone : 0;
    },
    seed: 14,
  });
  grid.cylinder([0, 24], -4, 6, [47, 45], deck);
  grid.fill([-46, 6, -22], [46, 6, 70], (x, _y, z) => {
    const reach = Math.hypot(x, z - 24);
    return Math.abs(reach - 41) < 1.2 || Math.abs(reach - 18) < 1 ? line : 0;
  });
  const tones = ["36d6ff", "ff9d42", "7dff9b", "d58bff"].map((hex) =>
    grid.material(hex, "ffffff", kinds.glow),
  );
  const branches = [
    { x: 0, tone: 0, from: -14, to: 64 },
    { x: 13, tone: 1, from: -2, to: 44 },
    { x: -13, tone: 2, from: 8, to: 58 },
    { x: 25, tone: 3, from: 18, to: 36 },
  ];
  for (const { x, tone, from, to } of branches) {
    const paint = tones[tone] ?? 0;
    const start = tone === 3 ? 13 : 0;
    grid.line([x, 7, from + 6], [x, 7, to - 6], 0.9, paint);
    grid.line([start, 7, from - 5], [x, 7, from + 6], 0.9, paint);
    grid.line([x, 7, to - 6], [start, 7, to + 4], 0.9, paint);
    for (let z = from + 8; z < to - 4; z += 11) {
      grid.cylinder([x, z], 7, 9, [3, 2.6], paint);
    }
  }
  for (let lamp = 0; lamp < 20; lamp++) {
    const angle = (lamp / 20) * Math.PI * 2;
    const x = Math.cos(angle) * 45;
    const z = 24 + Math.sin(angle) * 45;
    grid.box([x - 1, 6, z - 1], [x + 1, 9, z + 1], lamp % 2 ? (tones[0] ?? 0) : line);
  }
  const leaves = grid.material("2f6f78", "1f4c63");
  scatter(
    land,
    3,
    120,
    (x, z) => Math.hypot(x, z - 24) > 53 && height(x, z) < 22,
    (x, y, z, pick) => plantPine(grid, [x, y, z], 6 + pick() * 5, leaves, ice),
  );
  buildJet(grid, 58);
  return grid;
}
