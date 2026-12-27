import { Grid, kinds } from "../grid.ts";
import { makeLand, makeRiver, scatter } from "../land.ts";
import { hash, layered, smooth } from "../noise.ts";

const beadCount = 16;

function threadBeads(grid: Grid): void {
  const shell = grid.material("3b2a5e", "241a40", kinds.orbit);
  const gold = grid.material("f2b84b", "ffdf94", kinds.orbit);
  const glyphs = ["c58bff", "6fe9ff", "ffcf5c", "ff7fc4"].map((hex) =>
    grid.material(hex, "ffffff", kinds.orbitGlow),
  );
  for (let bead = 0; bead < beadCount; bead++) {
    const angle = (bead / beadCount) * Math.PI * 2;
    const x = Math.cos(angle) * 84;
    const z = Math.sin(angle) * 84;
    const glyph = glyphs[bead % glyphs.length] ?? shell;
    const y = 62;
    grid.fill([x - 12, y - 12, z - 12], [x + 12, y + 12, z + 12], (px, py, pz) => {
      const reach = Math.hypot(px - x, py - y, pz - z);
      if (reach > 11) {
        return 0;
      }
      const u = -Math.sin(angle) * (px - x) + Math.cos(angle) * (pz - z);
      const v = py - y;
      const ring = Math.hypot(u, v);
      if (Math.abs(ring - 7) < 1.1) {
        return gold;
      }
      const marks = [
        Math.abs(u) < 1.2 || Math.abs(v) < 1.2,
        Math.abs(Math.abs(u) - Math.abs(v)) < 1.4,
        Math.abs(ring - 3) < 1.2,
      ];
      const mark = marks[bead % 3];
      return ring < 5.6 && mark ? glyph : shell;
    });
  }
  for (let step = 0; step < 900; step++) {
    const angle = (step / 900) * Math.PI * 2;
    grid.ellipsoid([Math.cos(angle) * 84, 62, Math.sin(angle) * 84], [1.4, 1.4, 1.4], gold);
  }
}

function raiseSpire(grid: Grid, x: number, z: number, y: number, scale: number): void {
  const wall = grid.material("e7c98d", "c79a55");
  const roof = grid.material("7a3fd0", "a66bff");
  const lamp = grid.material("ffd56b", "fff2c4", kinds.glow);
  let base = y;
  for (let tier = 0; tier < 4; tier++) {
    const wide = Math.round(scale * (1 - tier * 0.2));
    const tall = Math.round(scale * (1.15 - tier * 0.12));
    grid.cylinder([x, z], base, base + tall, [wide, wide * 0.9], wall);
    grid.fill(
      [x - wide, base + 2, z - wide],
      [x + wide, base + tall - 2, z + wide],
      (px, py, pz) => {
        const turn = Math.atan2(pz - z, px - x);
        const shell = Math.abs(Math.hypot(px - x, pz - z) - wide) < 1.2;
        return shell && (turn * wide + 60) % 5 < 2.3 && py % 6 < 4 ? lamp : 0;
      },
    );
    grid.cylinder([x, z], base + tall, base + tall + scale * 0.32, [wide * 1.5, wide * 0.8], roof);
    base += tall + Math.round(scale * 0.32);
  }
  grid.cylinder([x, z], base, base + scale * 1.5, [scale * 0.3, 0.5], roof);
  grid.ellipsoid([x, base + scale * 1.6, z], [1.8, 1.8, 1.8], lamp);
}

export function kimoyo(): Grid {
  const grid = new Grid();
  const path = (z: number) => Math.sin(z / 16) * 12;
  const height = (x: number, z: number) =>
    smooth(64, 8, Math.hypot(x, z + 18)) * (30 + Math.abs(layered(x / 14, z / 14, 3) - 0.5) * 26) +
    layered(x / 22, z / 22, 9) * 5 -
    2;
  const crystal = grid.material("7c5cff", "c59bff");
  const land = makeLand(grid, {
    grass: grid.material("6b3fa8", "3f8f6d"),
    soil: grid.material("5b3a78", "41285e"),
    rock: grid.material("3c2a5c", "20163a"),
    vine: grid.material("a26bff", "4fd6a0"),
    height,
    ground: (x, z) => (height(x, z) > 14 && hash(x >> 1, z >> 1) > 0.55 ? crystal : 0),
    seed: 41,
  });
  makeRiver(grid, land, {
    water: grid.material("8a5cff", "ff8be0", kinds.water),
    bank: grid.material("f2c566", "d99a3c"),
    width: 9,
    path,
    from: 24,
  });
  raiseSpire(grid, 0, -18, 29, 17);
  const spires: [number, number][] = [[0, -18]];
  scatter(
    land,
    12,
    240,
    (x, z) =>
      Math.abs(x - path(z)) > 20 &&
      spires.every(([ox, oz]) => Math.hypot(ox - x, oz - z) > (ox === 0 ? 40 : 20)),
    (x, y, z, pick) => {
      spires.push([x, z]);
      raiseSpire(grid, x, z, y, 5 + pick() * 3.4);
    },
  );
  const gem = grid.material("b98cff", "f4e4ff", kinds.glow);
  scatter(
    land,
    33,
    70,
    (x, z) =>
      Math.abs(x - path(z)) > 14 &&
      spires.every(([ox, oz]) => Math.hypot(ox - x, oz - z) > (ox === 0 ? 24 : 11)),
    (x, y, z, pick) => {
      const lean = (pick() - 0.5) * 6;
      grid.line([x, y, z], [x + lean, y + 6 + pick() * 9, z + lean * 0.5], 2, gem, 0.5);
    },
  );
  threadBeads(grid);
  return grid;
}
