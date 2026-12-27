import { Grid, kinds } from "../grid.ts";
import { makeLand, makeRiver, rolling, scatter } from "../land.ts";
import { hash, random } from "../noise.ts";

const webY = 62;
const webZ = -4;

type Spot = readonly [number, number, number];

function growArch(grid: Grid, side: number, bark: number): void {
  const trail: Spot[] = [];
  for (let step = 0; step <= 40; step++) {
    const amount = step / 40;
    const angle = Math.PI * (0.5 - side * 0.5) + side * amount * Math.PI * 0.56;
    trail.push([
      Math.cos(angle) * 62 + Math.sin(step / 4) * 2.4,
      amount * 6 + Math.sin(angle) * 104 * (0.5 + amount * 0.5),
      webZ - 6 + Math.cos(step / 5) * 3,
    ]);
  }
  for (const [step, spot] of trail.entries()) {
    const next = trail[step + 1];
    if (next) {
      grid.line(spot, next, 9.5 - step * 0.16, bark, 9.3 - step * 0.16);
    }
  }
  const pick = random(side + 40);
  for (let root = 0; root < 7; root++) {
    const angle = pick() * Math.PI * 2;
    grid.line(
      [side * 62, 9, webZ - 6],
      [side * 62 + Math.cos(angle) * 20, -1, webZ - 6 + Math.sin(angle) * 20],
      4,
      bark,
      1.4,
    );
  }
}

function spinWeb(grid: Grid): void {
  const silk = grid.material("cfd8ff", "8f9be8", kinds.glow);
  const dew = grid.material("ffffff", "b9f4ff", kinds.glow);
  const violet = grid.material("b18cff", "e2d0ff", kinds.glow);
  const spokes = 14;
  const reach = (angle: number) => 50 + Math.sin(angle * 3 + 1) * 4;
  const at = (angle: number, distance: number): Spot => [
    Math.cos(angle) * distance,
    webY + Math.sin(angle) * distance * 0.92,
    webZ,
  ];
  for (let spoke = 0; spoke < spokes; spoke++) {
    const angle = (spoke / spokes) * Math.PI * 2 + 0.1;
    grid.line(at(angle, 3), at(angle, reach(angle) + 5), 0.5, silk);
  }
  for (let ring = 1; ring <= 9; ring++) {
    for (let spoke = 0; spoke < spokes; spoke++) {
      const from = (spoke / spokes) * Math.PI * 2 + 0.1;
      const to = ((spoke + 1) / spokes) * Math.PI * 2 + 0.1;
      const start = at(from, (ring / 9.5) * reach(from));
      const end = at(to, ((ring + 0.12) / 9.5) * reach(to));
      const middle: Spot = [
        ((start[0] + end[0]) / 2) * 0.955,
        webY + ((start[1] + end[1]) / 2 - webY) * 0.955,
        webZ,
      ];
      grid.line(start, middle, 0.5, silk);
      grid.line(middle, end, 0.5, silk);
      if (hash(ring, spoke) > 0.45) {
        const drop = hash(ring, spoke, 2) > 0.7 ? violet : dew;
        grid.ellipsoid(middle, [1.7, 1.7, 1.7], drop);
      }
    }
  }
  const body = grid.material("6f4bff", "9b7dff", kinds.bob);
  const eye = grid.material("ffffff", "ffffff", kinds.bobGlow);
  const leg = grid.material("3a2a7a", "5b45b8", kinds.bob);
  grid.ellipsoid([0, webY - 5, webZ + 5], [7, 8, 6], body);
  grid.ellipsoid([0, webY + 5, webZ + 6], [5, 4.6, 4.6], body);
  for (const side of [-1, 1]) {
    grid.ellipsoid([side * 2.4, webY + 6, webZ + 10], [1.4, 1.6, 1.4], eye);
    for (let index = 0; index < 4; index++) {
      const lift = 9 - index * 6;
      const knee: Spot = [side * 13, webY + lift + 3, webZ + 9];
      grid.line([side * 4, webY + 1 - index, webZ + 5], knee, 1, leg);
      grid.line(knee, [side * 18, webY + lift - 7, webZ + 2], 1, leg, 0.6);
    }
  }
}

export function orbweave(): Grid {
  const grid = new Grid();
  const bark = grid.material("5a4668", "372c4e");
  const path = (z: number) => 24 + Math.sin(z / 15) * 10;
  const land = makeLand(grid, {
    grass: grid.material("2c7a6b", "1d5561"),
    soil: grid.material("4d3a63", "392b50"),
    rock: grid.material("3b3358", "211d3a"),
    vine: grid.material("3fb58c", "7a5cff"),
    height: rolling(7, 17),
    seed: 31,
  });
  makeRiver(grid, land, {
    water: grid.material("5a6bff", "38c4e8", kinds.water),
    bank: grid.material("6d7fa8", "8fa6c9"),
    width: 8,
    path,
    from: 6,
  });
  growArch(grid, 1, bark);
  growArch(grid, -1, bark);
  spinWeb(grid);
  const canopy = grid.material("3d9a86", "6a59c9");
  const pick = random(6);
  for (let leaf = 0; leaf < 34; leaf++) {
    const angle = pick() * Math.PI;
    grid.ellipsoid(
      [Math.cos(angle) * 64, 14 + Math.sin(angle) * 104, webZ - 12 + pick() * 10],
      [6 + pick() * 6, 4 + pick() * 3, 6 + pick() * 5],
      canopy,
      0.35,
    );
  }
  const stem = grid.material("e9dcff", "b8a8dd");
  const caps = ["ff6fb1", "5fe8ff", "ffd36b"].map((hex) =>
    grid.material(hex, "ffffff", kinds.glow),
  );
  scatter(
    land,
    19,
    120,
    (x, z) => Math.abs(x - path(z)) > 14 && Math.abs(Math.abs(x) - 62) > 16,
    (x, y, z, choose) => {
      const tall = 4 + choose() * 11;
      const wide = 2.4 + tall * 0.3;
      grid.line([x, y, z], [x, y + tall, z], 1, stem);
      grid.cylinder(
        [x, z],
        y + tall,
        y + tall + wide * 0.8,
        [wide, wide * 0.35],
        caps[Math.floor(choose() * 3)] ?? stem,
      );
    },
  );
  const fern = grid.material("2f9c7c", "58d6a4");
  scatter(
    land,
    27,
    220,
    (x, z) => Math.abs(x - path(z)) > 13,
    (x, y, z, choose) => grid.ellipsoid([x, y + 1, z], [2.4, 1.6 + choose() * 2, 2.4], fern, 0.6),
  );
  return grid;
}
