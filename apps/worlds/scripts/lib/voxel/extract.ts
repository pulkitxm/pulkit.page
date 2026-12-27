import { type Grid, kinds, origin, size } from "./grid.ts";
import { clamp, hash, noise } from "./noise.ts";

export interface Cloud {
  data: Uint8Array<ArrayBuffer>;
  count: number;
  unit: number;
}

const stride = 8;
const block = 8;
const light = { x: -0.5, y: 0.68, z: 0.54 };
const emissive = new Set<number>([kinds.glow, kinds.orbitGlow, kinds.bobGlow, kinds.lidGlow]);
const coarse = {
  x: Math.ceil(size.x / block),
  y: Math.ceil(size.y / block),
  z: Math.ceil(size.z / block),
};

function glowField(grid: Grid): Float32Array {
  let field = new Float32Array(coarse.x * coarse.y * coarse.z * 3);
  for (let index = 0; index < grid.cells.length; index++) {
    const material = grid.materials[grid.cells[index] ?? 0];
    if (!(material && emissive.has(material.kind))) {
      continue;
    }
    const x = index % size.x;
    const z = Math.floor(index / size.x) % size.z;
    const y = Math.floor(index / (size.x * size.z));
    const cell =
      (Math.floor(x / block) +
        coarse.x * (Math.floor(z / block) + coarse.z * Math.floor(y / block))) *
      3;
    for (let channel = 0; channel < 3; channel++) {
      field[cell + channel] = (field[cell + channel] ?? 0) + (material.color[channel] ?? 0) / 255;
    }
  }
  const steps = [3, coarse.x * 3, coarse.x * coarse.z * 3];
  for (const step of [...steps, ...steps]) {
    const next = new Float32Array(field.length);
    for (let index = 0; index < field.length; index++) {
      next[index] =
        (field[index] ?? 0) * 0.44 +
        ((field[index - step] ?? 0) + (field[index + step] ?? 0)) * 0.28;
    }
    field = next;
  }
  return field;
}

function sampleGlow(field: Float32Array, x: number, y: number, z: number, channel: number): number {
  const px = x / block - 0.5;
  const py = y / block - 0.5;
  const pz = z / block - 0.5;
  const ix = Math.floor(px);
  const iy = Math.floor(py);
  const iz = Math.floor(pz);
  let total = 0;
  for (let corner = 0; corner < 8; corner++) {
    const ox = corner & 1;
    const oy = (corner >> 1) & 1;
    const oz = corner >> 2;
    const weight =
      (ox ? px - ix : 1 - px + ix) * (oy ? py - iy : 1 - py + iy) * (oz ? pz - iz : 1 - pz + iz);
    const cell = (ix + ox + coarse.x * (iz + oz + coarse.z * (iy + oy))) * 3 + channel;
    total += (field[cell] ?? 0) * weight;
  }
  return total;
}

function reduce(grid: Grid, unit: number) {
  if (unit === 1) {
    return { cells: grid.cells, ...size };
  }
  const x = size.x / unit;
  const y = size.y / unit;
  const z = size.z / unit;
  const cells = new Uint8Array(x * y * z);
  for (let index = 0; index < grid.cells.length; index++) {
    const value = grid.cells[index] ?? 0;
    if (value === 0) {
      continue;
    }
    const column = Math.floor((index % size.x) / unit);
    const layer = Math.floor((Math.floor(index / size.x) % size.z) / unit);
    const row = Math.floor(Math.floor(index / (size.x * size.z)) / unit);
    cells[column + x * (layer + z * row)] = value;
  }
  return { cells, x, y, z };
}

export function extract(grid: Grid, unit: number): Cloud {
  const { cells, x: width, y: height, z: depth } = reduce(grid, unit);
  const row = width * depth;
  const field = glowField(grid);
  let data = new Uint8Array(1 << 21);
  let count = 0;
  const filled = (x: number, y: number, z: number): number => {
    if (x < 0 || y < 0 || z < 0 || x >= width || y >= height || z >= depth) {
      return 0;
    }
    return (cells[(x | 0) + width * ((z | 0) + depth * (y | 0))] ?? 0) > 0 ? 1 : 0;
  };
  const shade = (x: number, y: number, z: number): number => {
    let nx = 0;
    let ny = 0;
    let nz = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!filled(x + dx, y + dy, z + dz)) {
            nx += dx;
            ny += dy;
            nz += dz;
          }
        }
      }
    }
    const length = Math.hypot(nx, ny, nz) || 1;
    nx /= length;
    ny /= length;
    nz /= length;
    let shadow = 1;
    const start = 2.2;
    for (let step = 0; step < 34 / unit; step++) {
      const travel = start + step * 1.7;
      if (
        filled(
          x + 0.5 + nx * 1.2 + light.x * travel,
          y + 0.5 + ny * 1.2 + light.y * travel,
          z + 0.5 + nz * 1.2 + light.z * travel,
        )
      ) {
        shadow = 0.3 + (0.5 * step * unit) / 34;
        break;
      }
    }
    let open = 0;
    for (const reach of [2, 4, 7]) {
      open += 1 - filled(x + 0.5 + nx * reach, y + 0.5 + ny * reach + 1, z + 0.5 + nz * reach);
    }
    const diffuse = Math.max(0, nx * light.x + ny * light.y + nz * light.z);
    return (0.26 + 0.86 * diffuse * shadow + 0.14 * Math.max(0, ny)) * (0.55 + 0.15 * open);
  };
  for (let index = 0; index < cells.length; index++) {
    const id = cells[index] ?? 0;
    if (
      id === 0 ||
      (cells[index - 1] &&
        cells[index + 1] &&
        cells[index - width] &&
        cells[index + width] &&
        cells[index - row] &&
        cells[index + row])
    ) {
      continue;
    }
    const material = grid.materials[id];
    if (!material) {
      continue;
    }
    const x = index % width;
    const z = Math.floor(index / width) % depth;
    const y = Math.floor(index / row);
    if ((count + 1) * stride > data.length) {
      const larger = new Uint8Array(data.length * 2);
      larger.set(data);
      data = larger;
    }
    const at = count * stride;
    const glows = emissive.has(material.kind);
    const lit = glows ? 1 : shade(x, y, z);
    const blend = clamp(
      noise((x * unit) / 7, (z * unit) / 7 + (y * unit) / 5, id) * 0.9 +
        hash(x, y, z) * 0.55 -
        0.22,
    );
    data[at] = x;
    data[at + 1] = y;
    data[at + 2] = z;
    data[at + 3] = material.kind;
    for (let channel = 0; channel < 3; channel++) {
      const base =
        (material.color[channel] ?? 0) * (1 - blend) + (material.alternate[channel] ?? 0) * blend;
      const bleed = glows ? 0 : sampleGlow(field, x * unit, y * unit, z * unit, channel);
      data[at + 4 + channel] = Math.min(255, base * lit * 1.08 + Math.min(1, bleed * 0.05) * 105);
    }
    data[at + 7] = Math.floor(hash(x, y, z) * 255);
    count++;
  }
  return { data: data.slice(0, count * stride), count, unit };
}

export const center = origin;
