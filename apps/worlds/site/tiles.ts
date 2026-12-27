import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp, { type Sharp } from "sharp";
import type { Tile } from "../scripts/lib/tiles.ts";
import type { Build } from "./builds.ts";
import { mounts } from "./mounts.ts";
import type { Post } from "./posts.ts";

export const atlasColumns = 16;
const thumbnail = 56;
const postColors: Readonly<Record<string, string>> = {
  "/writing/system-design/": "oklch(0.36 0.02 265)",
  "/writing/design-engineering/": "oklch(0.5 0.02 265)",
};

function locate(image: string): string {
  const path = image.slice(1);
  const mount = mounts.find((entry) => path.startsWith(`${entry.path}/`));
  if (!mount) {
    throw new Error(`No folder serves ${image}`);
  }
  return join(mount.source, path.slice(mount.path.length + 1));
}

function linear(channel: number): number {
  const value = channel / 255;
  return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function toOklab(red: number, green: number, blue: number): [number, number, number] {
  const [r, g, b] = [linear(red), linear(green), linear(blue)];
  const l = Math.cbrt(0.412_221 * r + 0.536_333 * g + 0.051_446 * b);
  const m = Math.cbrt(0.211_903 * r + 0.680_7 * g + 0.107_397 * b);
  const s = Math.cbrt(0.088_302 * r + 0.281_719 * g + 0.629_979 * b);
  return [
    0.210_454 * l + 0.793_618 * m - 0.004_072 * s,
    1.977_998 * l - 2.428_592 * m + 0.450_594 * s,
    0.025_904 * l + 0.782_772 * m - 0.808_676 * s,
  ];
}

function mainColor(pixels: Uint8Array): string {
  const bins = Array.from({ length: 18 }, () => ({ a: 0, b: 0, light: 0, weight: 0 }));
  let brightness = 0;
  for (let at = 0; at < pixels.length; at += 3) {
    const [light, a, b] = toOklab(pixels[at] ?? 0, pixels[at + 1] ?? 0, pixels[at + 2] ?? 0);
    const chroma = Math.hypot(a, b);
    brightness += light;
    const bin = bins[Math.floor(((Math.atan2(b, a) / Math.PI + 1) / 2) * 17.99)];
    if (bin && chroma > 0.045) {
      const weight = chroma ** 1.5;
      bin.a += a * weight;
      bin.b += b * weight;
      bin.light += light * weight;
      bin.weight += weight;
    }
  }
  const count = pixels.length / 3;
  const [best] = bins.sort((left, right) => right.weight - left.weight);
  if (!best || best.weight / count < 0.0006) {
    const gray = Math.min(0.64, Math.max(0.24, brightness / count));
    return `oklch(${gray.toFixed(3)} 0.012 265)`;
  }
  const chroma = Math.hypot(best.a, best.b) / best.weight;
  const hue = ((Math.atan2(best.b, best.a) * 180) / Math.PI + 360) % 360;
  const light = Math.min(0.74, Math.max(0.5, best.light / best.weight));
  return `oklch(${light.toFixed(3)} ${Math.min(0.21, Math.max(0.1, chroma * 1.15)).toFixed(3)} ${hue.toFixed(1)})`;
}

async function atlas(
  builds: readonly Build[],
  [width, height]: readonly [number, number],
): Promise<Sharp> {
  const cells = await Promise.all(
    builds.map(async (build, index) => ({
      input: await sharp(locate(build.image))
        .resize(width, height, { fit: "cover" })
        .png()
        .toBuffer(),
      left: (index % atlasColumns) * width,
      top: Math.floor(index / atlasColumns) * height,
    })),
  );
  return sharp({
    create: {
      width: atlasColumns * width,
      height: Math.ceil(builds.length / atlasColumns) * height,
      channels: 3,
      background: "#17191c",
    },
  }).composite(cells);
}

export async function drawTiles(builds: readonly Build[], dist: string): Promise<void> {
  const folder = join(dist, "assets/tiles");
  mkdirSync(folder, { recursive: true });
  const [thumbnails, mosaics, colors] = await Promise.all([
    atlas(builds, [thumbnail, thumbnail]),
    atlas(builds, [8, 5]),
    Promise.all(
      builds.map(async (build) =>
        mainColor(
          await sharp(locate(build.image))
            .resize(48, 30, { fit: "fill" })
            .removeAlpha()
            .toColourspace("srgb")
            .raw()
            .toBuffer(),
        ),
      ),
    ),
  ]);
  await Promise.all([
    thumbnails.webp({ quality: 80 }).toFile(join(folder, "thumbnails.webp")),
    mosaics.png().toFile(join(folder, "mosaics.png")),
  ]);
  writeFileSync(join(folder, "colors.json"), JSON.stringify(colors));
}

export function readTiles(builds: readonly Build[], posts: readonly Post[], dist: string): Tile[] {
  const colors: string[] = JSON.parse(readFileSync(join(dist, "assets/tiles/colors.json"), "utf8"));
  return [
    ...builds.map((build, index) => ({
      title: build.title,
      note: build.tagline,
      href: `/builds/${build.slug}/`,
      shelf: build.shelf,
      color: colors[index] ?? "#17191c",
      image: build.image,
    })),
    ...posts.map((post) => ({
      title: post.title,
      note: `${post.minutes} min read`,
      href: post.path,
      shelf: "writing",
      color: postColors[post.series?.path ?? ""] ?? "oklch(0.24 0.02 265)",
    })),
  ];
}
