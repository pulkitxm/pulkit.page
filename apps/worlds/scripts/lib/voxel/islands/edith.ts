import { Grid, kinds } from "../grid.ts";
import { makeLand, makeRiver, plantTree, rolling, scatter } from "../land.ts";
import { hash } from "../noise.ts";

const lensY = 62;
const lensX = 41;
const lensZ = -8;

function squircle(x: number, y: number, width: number, height: number): number {
  return ((Math.abs(x) / width) ** 3.4 + (Math.abs(y) / height) ** 3.4) ** (1 / 3.4);
}

function buildGlasses(grid: Grid): void {
  const frame = grid.material("23262f", "3a3f4d");
  const trim = grid.material("e9b15a", "ffd98f");
  const screen = grid.material("0b2a4a", "0e3a63", kinds.glow);
  const cyan = grid.material("5fe3ff", "9ff1ff", kinds.glow);
  const amber = grid.material("ffb347", "ffd27a", kinds.glow);
  const mint = grid.material("6dffb0", "a4ffd0", kinds.glow);
  const paints = [cyan, amber, mint];
  for (const side of [-1, 1]) {
    const cx = side * lensX;
    grid.fill([cx - 40, lensY - 32, lensZ - 5], [cx + 40, lensY + 32, lensZ + 4], (x, y, z) => {
      const reach = squircle(x - cx, y - lensY, 37, 29);
      if (reach > 1) {
        return 0;
      }
      if (reach > 0.8) {
        return z === lensZ + 4 && reach > 0.955 ? trim : frame;
      }
      return Math.abs(z - lensZ) <= 1 ? screen : 0;
    });
    grid.fill([cx - 28, lensY - 22, lensZ + 2], [cx + 28, lensY + 22, lensZ + 2], (x, y) => {
      const u = x - cx;
      const v = y - lensY;
      if (squircle(u, v, 37, 29) > 0.74) {
        return 0;
      }
      if (side < 0) {
        const ring = Math.hypot(u, v);
        const turn = Math.atan2(v, u);
        if (Math.abs(ring - 17) < 1.2) {
          return turn > -2.2 ? cyan : 0;
        }
        if (Math.abs(ring - 12) < 1) {
          return turn < 1.4 ? amber : 0;
        }
        if (Math.abs(ring - 7) < 1) {
          return Math.abs(turn) < 2.4 ? mint : 0;
        }
        return ring < 2.4 ? cyan : 0;
      }
      const column = Math.floor((u + 24) / 6);
      const tall = 5 + hash(column, 5) * 25;
      if (v < -14) {
        return v === -15 ? cyan : 0;
      }
      if (v < -14 + tall) {
        return (u + 240) % 6 < 4 ? (paints[column % 3] ?? cyan) : 0;
      }
      return v > 16 && v % 3 === 0 && u < 6 ? cyan : 0;
    });
    grid.line([cx + side * 36, lensY + 14, lensZ], [cx + side * 41, lensY + 12, -60], 3.4, frame);
    grid.line([cx + side * 41, lensY + 12, -60], [cx + side * 40, lensY - 12, -76], 3.2, frame);
    grid.box([cx - 5, 0, lensZ - 5], [cx + 5, lensY - 27, lensZ + 3], frame);
    grid.box([cx - 9, 0, lensZ - 9], [cx + 9, 5, lensZ + 7], trim);
  }
  grid.fill([-8, lensY - 4, lensZ - 4], [8, lensY + 18, lensZ + 3], (x, y) =>
    Math.abs(y - (lensY + 10 - (x * x) / 9)) < 4.4 ? frame : 0,
  );
}

function buildTown(grid: Grid, x: number, z: number, tall: number, wide: number): void {
  const walls = grid.material("cfd6e6", "8d9cc0");
  const roof = grid.material("3f6fd8", "6b98ff");
  const window = grid.material("ffd886", "fff0c0", kinds.glow);
  grid.box([x - wide, 0, z - wide], [x + wide, tall, z + wide], walls);
  grid.fill([x - wide, 3, z - wide], [x + wide, tall - 2, z + wide], (px, py, pz) => {
    const face = Math.abs(pz - z) === wide ? px - x : pz - z;
    const edge = Math.abs(px - x) === wide || Math.abs(pz - z) === wide;
    return edge && py % 4 < 2 && (face + 30) % 3 !== 0 && hash(px >> 1, py >> 2, pz >> 1) > 0.42
      ? window
      : 0;
  });
  grid.box([x - wide - 1, tall, z - wide - 1], [x + wide + 1, tall + 1, z + wide + 1], roof);
  if (tall > 22) {
    grid.line([x, tall, z], [x, tall + 9, z], 0.7, roof);
    grid.set(x, tall + 10, z, window);
  }
}

function buildDrone(grid: Grid, x: number, y: number, z: number): void {
  const body = grid.material("f2f4fa", "aab4cc", kinds.orbit);
  const lamp = grid.material("5fe3ff", "5fe3ff", kinds.orbitGlow);
  grid.box([x - 3, y, z - 2], [x + 3, y + 1, z + 2], body);
  grid.box([x - 1, y + 2, z - 1], [x + 1, y + 2, z + 1], lamp);
  for (const [ox, oz] of [
    [-5, -4],
    [5, -4],
    [-5, 4],
    [5, 4],
  ] as const) {
    grid.box([x + ox - 2, y + 2, z + oz - 1], [x + ox + 2, y + 2, z + oz + 1], body);
  }
}

export function edith(): Grid {
  const grid = new Grid();
  const grass = grid.material("4fbf62", "2f8f55");
  const plaza = grid.material("d8cfba", "b9ad93");
  const path = (z: number) => Math.sin(z / 22) * 9;
  const land = makeLand(grid, {
    grass,
    soil: grid.material("8a5f41", "6e4a34"),
    rock: grid.material("6d5b56", "473c40"),
    vine: grid.material("3f9a4b", "69c95d"),
    height: rolling(4, 11),
    ground: (x, z) => (Math.abs(z + 8) < 15 && Math.abs(x) < 74 ? plaza : 0),
    seed: 4,
  });
  makeRiver(grid, land, {
    water: grid.material("2ec4e6", "1583c4", kinds.water),
    bank: grid.material("e7d6a4", "cdb67d"),
    width: 12,
    path,
    from: 12,
  });
  buildGlasses(grid);
  const towns: [number, number][] = [];
  scatter(
    land,
    8,
    260,
    (x, z) =>
      Math.abs(z + 8) > 21 &&
      Math.abs(x - path(z)) > 25 &&
      towns.every(([ox, oz]) => Math.hypot(ox - x, oz - z) > 16),
    (x, _y, z, pick) => {
      towns.push([x, z]);
      const tall = z > 0 ? 9 + pick() * 17 : 14 + pick() * 30;
      buildTown(grid, x, z, Math.round(tall), 4 + Math.floor(pick() * 3));
    },
  );
  const trunk = grid.material("7b5236");
  const leaves = grid.material("3fae55", "8be06a");
  scatter(
    land,
    21,
    90,
    (x, z) =>
      Math.abs(z + 8) > 14 &&
      Math.abs(x - path(z)) > 18 &&
      towns.every(([ox, oz]) => Math.hypot(ox - x, oz - z) > 9),
    (x, y, z, pick) => plantTree(grid, [x, y, z], 3 + pick() * 2, trunk, leaves),
  );
  buildDrone(grid, 66, 104, 30);
  buildDrone(grid, -58, 112, -24);
  buildDrone(grid, 8, 118, -62);
  return grid;
}
