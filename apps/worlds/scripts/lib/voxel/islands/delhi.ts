import { Grid, kinds } from "../grid.ts";
import { makeLand, makeRiver, plantTree, rolling, scatter } from "../land.ts";
import { hash } from "../noise.ts";

function buildGate(grid: Grid, cx: number, cz: number): void {
  const stone = grid.material("e2b27a", "c98f58");
  const shade = grid.material("b57a48", "9c6238");
  const lamp = grid.material("ffc96b", "ffe9b8", kinds.glow);
  grid.box([cx - 34, 0, cz - 13], [cx + 34, 4, cz + 13], shade);
  grid.fill([cx - 30, 5, cz - 10], [cx + 30, 92, cz + 10], (x, y, z) => {
    const u = Math.abs(x - cx);
    const v = Math.abs(z - cz);
    const wide = y > 76 ? 24 - (y > 84 ? 5 : 0) : 29;
    const deep = y > 76 ? 8 - (y > 84 ? 2 : 0) : 10;
    if (u > wide || v > deep) {
      return 0;
    }
    if (y < 58 && (u < 13 || (y > 44 && Math.hypot(u, y - 45) < 13))) {
      return 0;
    }
    if (y < 34 && v < 5 && u < 27) {
      return 0;
    }
    if ([20, 42, 62, 76, 84].some((level) => Math.abs(y - level) < 1.3)) {
      return shade;
    }
    if (v === deep && y > 64 && y < 73 && u < 20) {
      return (x + 200) % 4 < 2 && y % 5 < 3 ? shade : stone;
    }
    return stone;
  });
  grid.cylinder([cx, cz], 93, 96, [8, 6], shade);
  for (const side of [-1, 1]) {
    grid.box([cx + side * 14 - 1, 5, cz + 8], [cx + side * 14 + 1, 7, cz + 11], lamp);
  }
  grid.ellipsoid([cx, 9, cz], [3, 4, 3], lamp);
}

function openLotus(grid: Grid, cx: number, cz: number): void {
  const petal = grid.material("fbf7f1", "d9dfee");
  const pool = grid.material("3fc3e8", "2387c4", kinds.water);
  const glow = grid.material("ffd98c", "fff2cf", kinds.glow);
  grid.cylinder([cx, cz], 0, 2, [30, 30], petal);
  grid.fill([cx - 30, 2, cz - 30], [cx + 30, 2, cz + 30], (x, _y, z) => {
    const reach = Math.hypot(x - cx, z - cz);
    const turn = Math.atan2(z - cz, x - cx);
    return reach < 28 && reach > 17 && Math.abs(Math.sin(turn * 4.5)) > 0.25 ? pool : 0;
  });
  const layers = [
    { count: 9, base: 17, tall: 17, lean: 7, phase: 0 },
    { count: 9, base: 13, tall: 28, lean: -1, phase: 0.35 },
    { count: 9, base: 9, tall: 37, lean: -6, phase: 0 },
  ];
  for (const { count, base, tall, lean, phase } of layers) {
    for (let index = 0; index < count; index++) {
      const angle = (index / count) * Math.PI * 2 + phase;
      for (let step = 0; step <= tall * 1.5; step++) {
        const v = step / (tall * 1.5);
        const reach = base + lean * v * v + Math.sin(v * Math.PI) * 3;
        const half = 7 * Math.sqrt(1 - v) * (0.6 + v * 0.7);
        for (let u = -half; u <= half; u += 0.6) {
          const bend = reach - (u * u) / 22;
          grid.set(
            cx + Math.cos(angle) * bend - Math.sin(angle) * u,
            3 + v * tall,
            cz + Math.sin(angle) * bend + Math.cos(angle) * u,
            petal,
          );
        }
      }
    }
  }
  grid.ellipsoid([cx, 12, cz], [6, 9, 6], glow);
}

function setDesk(grid: Grid, cx: number, cz: number): void {
  const wood = grid.material("9a5f3a", "7d4a2c");
  const rug = grid.material("8a2f4f", "b8435f");
  const weave = grid.material("f0b64f", "ffd98a");
  const dark = grid.material("20232c", "2f3440");
  const shirt = grid.material("2b2f3b", "3b4152");
  const skin = grid.material("b9805a", "a56e4b");
  const hair = grid.material("15131a", "2a2530");
  const chair = grid.material("4a5570", "36405a");
  const code = ["7dff9b", "5fe3ff", "ffb86b", "d58bff"].map((hex) =>
    grid.material(hex, "ffffff", kinds.glow),
  );
  const screen = grid.material("101a33", "16264a", kinds.glow);
  grid.fill([cx - 34, 2, cz - 22], [cx + 34, 3, cz + 28], (x, _y, z) => {
    const u = ((x - cx) / 33) ** 2 + ((z - cz - 3) / 25) ** 2;
    if (u > 1) {
      return 0;
    }
    return (u > 0.78 && u < 0.88) || (u < 0.5 && u > 0.42) ? weave : rug;
  });
  grid.box([cx - 26, 19, cz - 14], [cx + 26, 21, cz + 3], wood);
  for (const [x, z] of [
    [-24, -12],
    [24, -12],
    [-24, 1],
    [24, 1],
  ] as const) {
    grid.box([cx + x - 1, 3, cz + z - 1], [cx + x + 1, 19, cz + z + 1], wood);
  }
  grid.box([cx - 23, 26, cz - 13], [cx + 23, 53, cz - 11], dark);
  grid.box([cx - 3, 21, cz - 13], [cx + 3, 27, cz - 11], dark);
  grid.box([cx - 21, 28, cz - 10], [cx + 21, 51, cz - 10], screen);
  for (let row = 0; row < 8; row++) {
    const indent = [0, 2, 4, 4, 2, 4, 2, 0][row] ?? 0;
    const length = 8 + hash(row, 3) * 20;
    for (let x = 0; x < length; x++) {
      if (hash(x >> 2, row, 8) > 0.2) {
        const y = 48 - row * 2.6;
        grid.set(cx - 18 + indent * 1.5 + x, y, cz - 9, code[(row + (x >> 3)) % 4] ?? screen);
      }
    }
  }
  grid.box([cx - 9, 22, cz - 5], [cx + 9, 22, cz], dark);
  grid.cylinder([cx + 20, cz - 4], 22, 26, [2, 2], weave);
  grid.box([cx - 8, 13, cz + 10], [cx + 8, 15, cz + 23], chair);
  grid.box([cx - 8, 17, cz + 21], [cx + 8, 33, cz + 23], chair);
  grid.line([cx, 4, cz + 16], [cx, 13, cz + 16], 1.4, dark);
  grid.box([cx - 7, 4, cz + 15], [cx + 7, 5, cz + 17], dark);
  grid.box([cx - 1, 4, cz + 10], [cx + 1, 5, cz + 22], dark);
  grid.ellipsoid([cx, 26, cz + 15], [8.5, 11, 5.5], shirt);
  for (const side of [-1, 1]) {
    grid.line([cx + side * 8, 31, cz + 14], [cx + side * 10, 24, cz + 7], 2.4, shirt);
    grid.line([cx + side * 10, 24, cz + 7], [cx + side * 6, 24, cz - 1], 2, skin);
  }
  grid.ellipsoid([cx, 43, cz + 13], [7, 8.4, 7], skin);
  grid.fill([cx - 9, 40, cz + 4], [cx + 9, 54, cz + 22], (x, y, z) => {
    const reach = Math.hypot((x - cx) / 8.2, (y - 45) / 8.4, (z - cz - 14) / 7.8);
    return reach < 1.02 + hash(x, y, z) * 0.1 && (z > cz + 11 || y > 48) ? hair : 0;
  });
  grid.line([cx - 7.6, 44, cz + 12], [cx - 7, 44, cz + 5], 0.6, dark);
  grid.line([cx + 7.6, 44, cz + 12], [cx + 7, 44, cz + 5], 0.6, dark);
}

export function delhi(): Grid {
  const grid = new Grid();
  const path = (z: number) => -56 + Math.sin(z / 16) * 5 + z * 0.12;
  const land = makeLand(grid, {
    grass: grid.material("6cb455", "a3c45a"),
    soil: grid.material("b0754a", "8f5a3c"),
    rock: grid.material("8a5a4a", "553a3e"),
    vine: grid.material("5fae4a", "ffa53d"),
    height: rolling(3, 51),
    ground: (x, z) =>
      Math.abs(x + 26) < 7 && z < 60 && z > -46 ? grid.material("e6cfa4", "cfae7c") : 0,
    seed: 61,
  });
  makeRiver(grid, land, {
    water: grid.material("35a7d6", "1f73b0", kinds.water),
    bank: grid.material("d9a86c", "b98250"),
    width: 8,
    path,
    from: 0,
  });
  buildGate(grid, -26, -40);
  openLotus(grid, 48, -22);
  setDesk(grid, 4, 42);
  const trunk = grid.material("7a5136");
  const leaves = grid.material("4f9e48", "9ccf5a");
  const marigold = grid.material("ff9d2e", "ffcf4a");
  const clear = (x: number, z: number) =>
    Math.abs(x - path(z)) > 14 &&
    Math.hypot(x - 4, z - 44) > 38 &&
    Math.hypot(x - 48, z + 22) > 34 &&
    !(Math.abs(x + 26) < 38 && Math.abs(z + 40) < 17);
  scatter(
    land,
    71,
    150,
    (x, z) => clear(x, z) && Math.abs(x + 26) > 11,
    (x, y, z, pick) =>
      plantTree(grid, [x, y, z], 3.5 + pick() * 4, trunk, pick() > 0.28 ? leaves : marigold),
  );
  const kites = ["ff5a5f", "ffd166", "5fe3ff", "b388ff"].map((hex) =>
    grid.material(hex, "ffffff", kinds.bob),
  );
  for (const [index, paint] of kites.entries()) {
    const x = -72 + index * 42;
    const y = 104 + (index % 2) * 16;
    const z = 8 - index * 12;
    grid.fill([x - 6, y - 7, z], [x + 6, y + 7, z + 1], (px, py) =>
      Math.abs(px - x) / 6 + Math.abs(py - y) / 7 <= 1 ? paint : 0,
    );
    grid.line([x, y - 7, z], [x + 4, y - 18, z], 0.5, paint);
  }
  return grid;
}
