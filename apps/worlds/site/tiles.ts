import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import type { Tile } from "../scripts/lib/tiles.ts";
import { type Build, pickBand, thumbOf } from "./builds.ts";
import { locate } from "./mounts.ts";
import type { Post } from "./posts.ts";

const atlasColumns = 16;
const thumbnail = 56;

async function drawThumbnails(builds: readonly Build[], folder: string): Promise<void> {
  const cells = await Promise.all(
    builds.map(async (build, index) => ({
      input: await sharp(locate(build.image))
        .resize(thumbnail, thumbnail, { fit: "cover" })
        .png()
        .toBuffer(),
      left: (index % atlasColumns) * thumbnail,
      top: Math.floor(index / atlasColumns) * thumbnail,
    })),
  );
  await sharp({
    create: {
      width: atlasColumns * thumbnail,
      height: Math.ceil(builds.length / atlasColumns) * thumbnail,
      channels: 3,
      background: "#181818",
    },
  })
    .composite(cells)
    .webp({ quality: 50, effort: 6 })
    .toFile(join(folder, "thumbnails.webp"));
}

export async function drawTiles(builds: readonly Build[], dist: string): Promise<void> {
  const folder = join(dist, "assets/covers");
  mkdirSync(folder, { recursive: true });
  await Promise.all([
    drawThumbnails(builds, folder),
    sharp(locate("/assets/favicon.svg"), { density: 900 })
      .resize(180, 180)
      .flatten({ background: "#000" })
      .png()
      .toFile(join(folder, "touch-icon.png")),
    sharp(locate("/assets/favicon.svg"), { density: 900 })
      .resize(32, 32)
      .png()
      .toFile(join(dist, "favicon.ico")),
    ...builds.map((build) =>
      sharp(locate(build.image))
        .resize({ width: 840 })
        .webp({ quality: 60, effort: 6 })
        .toFile(join(dist, build.small)),
    ),
    ...pickBand(builds).map((build) =>
      sharp(locate(build.image))
        .resize({ width: 320 })
        .webp({ quality: 60, effort: 6 })
        .toFile(join(dist, thumbOf(build))),
    ),
  ]);
}

export function readTiles(builds: readonly Build[], posts: readonly Post[]): Tile[] {
  const tiles = [
    ...builds.map((build, index) => ({
      title: build.title,
      note: build.tagline,
      href: build.path,
      pictured: true,
      date: build.started ?? (index === 0 ? "now" : ""),
    })),
    ...posts.map((post) => ({
      title: post.title,
      note: `${post.minutes} min read`,
      href: post.path,
      pictured: false,
      date: post.date,
    })),
  ];
  const oldestFirst = tiles.toSorted((left, right) => left.date.localeCompare(right.date));
  const rank = new Map(oldestFirst.map((tile, index) => [tile, index / (tiles.length - 1)]));
  return tiles.map((tile) => ({
    title: tile.title,
    note: tile.note,
    href: tile.href,
    pictured: tile.pictured,
    heat: Number((rank.get(tile) ?? 0).toFixed(3)),
  }));
}
