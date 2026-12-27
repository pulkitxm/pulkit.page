import { Grid, kinds } from "../grid.ts";
import { makeLand, plantTree, rolling, scatter } from "../land.ts";
import { hash, random, smooth } from "../noise.ts";

export const lidPivot = { y: 15, z: -34 };

function buildLaptop(grid: Grid): void {
  const metal = grid.material("c9ced8", "a5adbb");
  const edge = grid.material("8f97a6", "777f90");
  const key = grid.material("2b2f3a", "3b4150");
  const lit = grid.material("ffe3a8", "fff6de", kinds.glow);
  const lid = grid.material("b9bfcb", "9aa2b1", kinds.lid);
  const bezel = grid.material("14161d", "1d2029", kinds.lid);
  const sky = ["2a1458", "5b1e87", "a92c8f", "e8486f", "ff8a4c", "ffc45e"].map((hex) =>
    grid.material(hex, hex, kinds.lidGlow),
  );
  const sun = grid.material("fff0b0", "ffe07a", kinds.lidGlow);
  const hill = grid.material("1b0f3a", "2c1750", kinds.lidGlow);
  const { y: base, z: back } = lidPivot;
  grid.box([-62, base - 9, back], [62, base, 42], metal);
  grid.box([-62, base - 9, 42], [62, base - 2, 43], edge);
  grid.carve([-54, base - 1, back + 9], [54, base, 8], () => true);
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 15; column++) {
      const x = -53 + column * 7.2;
      const z = back + 10 + row * 6.6;
      const space = row === 4 && column > 3 && column < 11;
      const paint = hash(row, column, 6) > 0.82 ? lit : key;
      grid.box([x, base - 1, z], [x + (space ? 7 : 5.4), base, z + 4.8], paint);
    }
  }
  grid.box([-20, base + 0, 14], [20, base, 37], edge);
  grid.fill([-62, base, back - 5], [62, base + 80, back], (x, y, z) => {
    const v = y - base;
    if (Math.abs(x) > 60 && v > 78) {
      return 0;
    }
    if (z < back) {
      return z < back - 3 ? lid : bezel;
    }
    if (Math.abs(x) > 57 || v < 5 || v > 75) {
      return bezel;
    }
    const ridge = 20 + Math.sin(x / 9) * 5 + Math.sin(x / 4.2 + 1) * 2.5;
    if (v < ridge) {
      return hill;
    }
    if (Math.hypot(x - 8, v - 37) < 16) {
      return v < 40 && v % 5 === 0 ? (sky[4] ?? 0) : sun;
    }
    const band = 5 - ((v - 18) / 58) * 5.6 + (hash(x, y) - 0.5) * 0.9;
    return sky[Math.max(0, Math.min(5, Math.round(band)))] ?? 0;
  });
}

function pourWater(grid: Grid): void {
  const water = grid.material("52c9f2", "2a8fd6", kinds.water);
  const fall = grid.material("e9fbff", "58bdf0", kinds.fall);
  const spray = grid.material("f4feff", "9adcf5", kinds.spray);
  const { y: base, z: back } = lidPivot;
  for (let z = back + 2; z <= 44; z++) {
    const half = 9 + Math.sin(z / 9) * 2 + smooth(0, 44, z) * 5;
    for (let x = Math.round(-half); x <= half; x++) {
      grid.set(x, base, z, water);
      grid.set(x, base + 1, z, water);
    }
  }
  for (let y = base; y > -2; y--) {
    for (let x = -15; x <= 15; x++) {
      grid.set(x, y, 45 + Math.min(3, (base - y) / 4), fall);
    }
  }
  for (let z = 46; z < 100; z++) {
    const half = 15 + Math.sin(z / 7) * 2;
    for (let x = Math.round(-half); x <= half; x++) {
      if (grid.get(x, -2, z) || grid.get(x, -4, z)) {
        for (let y = 4; y > -2; y--) {
          grid.set(x, y, z, 0);
        }
        grid.set(x, -2, z, water);
        grid.set(x, -3, z, water);
      }
    }
  }
  for (let x = -15; x <= 15; x++) {
    let rim = 100;
    while (rim > 60 && !grid.get(x, -3, rim)) {
      rim--;
    }
    for (let y = -2; y > -62; y--) {
      if (y > -50 || hash(x, y) > (-50 - y) / 12) {
        grid.set(x, y, rim + 1 + Math.min(3, Math.sqrt(-y) * 0.6), fall);
      }
    }
  }
  const pick = random(12);
  for (let drops = 0; drops < 200; drops++) {
    grid.set(-28 + pick() * 56, -50 - pick() * 18, 82 + pick() * 18, spray);
  }
}

export function hinge(): Grid {
  const grid = new Grid();
  const land = makeLand(grid, {
    grass: grid.material("49c79a", "1f9b86"),
    soil: grid.material("a0647f", "7d486d"),
    rock: grid.material("6b4a7c", "3b2856"),
    vine: grid.material("5fe0a8", "ff9bc8"),
    height: rolling(4, 71),
    seed: 23,
  });
  buildLaptop(grid);
  pourWater(grid);
  const trunk = grid.material("8b5a5a");
  const pink = grid.material("ff7eb6", "ffc2dd");
  const violet = grid.material("a06bff", "d9b8ff");
  const leaf = grid.material("35c48d", "8cf0b0");
  scatter(
    land,
    5,
    170,
    (x, z) => (Math.abs(x) > 70 || z > 54 || z < -46) && !(Math.abs(x) < 23 && z > 0),
    (x, y, z, pick) => {
      const choice = pick();
      const cool = choice < 0.65 ? violet : leaf;
      const leaves = choice < 0.4 ? pink : cool;
      plantTree(grid, [x, y, z], 3 + pick() * (z < -46 ? 5 : 2.4), trunk, leaves);
    },
  );
  return grid;
}
