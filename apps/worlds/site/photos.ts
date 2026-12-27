import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { repositoryRoot } from "@pulkit/shared/repository";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import sharp from "sharp";
import { locate } from "./mounts.ts";

const rowShape = 3.3;
const folder = join(repositoryRoot, "apps/page/assets/content");

export function smallPhoto(path: string): string {
  return path.replace("/assets/content/", "/assets/small/");
}

export function bannerOf(path: string): { image: string; small: string } {
  const image = path.replace("/assets/content/", "/assets/banners/");
  return { image, small: image.replace(".webp", "-small.webp") };
}

export interface Photo {
  path: string;
  width: number;
  height: number;
}

function mediaIn(text: string): string[] {
  return [...text.matchAll(/!\[[^\]]*\]\((\/assets\/content\/[^)\s]+)/g)].map(
    ([, path = ""]) => path,
  );
}

export function readClips(text: string): string[] {
  return mediaIn(text).filter((path) => path.endsWith(".mp4"));
}

export async function readPhotos(text: string, cover = ""): Promise<Photo[]> {
  const paths = mediaIn(text).filter((path) => !path.endsWith(".mp4"));
  const ordered = new Set([cover, ...paths].filter(Boolean));
  return await Promise.all(
    [...ordered].map(async (path) => {
      const { width, height } = await sharp(locate(path)).metadata();
      return { path, width, height };
    }),
  );
}

export function rowsOf(photos: readonly Photo[]): Photo[][] {
  const best: { cost: number; from: number }[] = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= photos.length; end++) {
    let across = 0;
    let choice = { cost: Number.POSITIVE_INFINITY, from: 0 };
    for (let from = end - 1; from >= 0; from--) {
      const photo = photos[from];
      across += photo ? photo.width / photo.height : 0;
      const cost = (best[from]?.cost ?? 0) + Math.log(across / rowShape) ** 2;
      if (cost < choice.cost) {
        choice = { cost, from };
      }
    }
    best.push(choice);
  }
  const rows: Photo[][] = [];
  for (let end = photos.length; end > 0; end = best[end]?.from ?? 0) {
    rows.unshift(photos.slice(best[end]?.from ?? 0, end));
  }
  return rows;
}

export async function drawPhotos(dist: string): Promise<void> {
  const files = readdirSync(join(folder, "events"), { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".webp"))
    .map((file) => `events/${file}`);
  await Promise.all(
    [...files, "pulkit-portrait.webp"].map(async (file) => {
      const output = join(dist, "assets/small", file);
      mkdirSync(dirname(output), { recursive: true });
      await sharp(locate(`/assets/content/${file}`))
        .resize({ width: 760, withoutEnlargement: true })
        .webp({ quality: 74 })
        .toFile(output);
    }),
  );
}

export async function drawBanners(paths: readonly string[], dist: string): Promise<void> {
  await Promise.all(
    paths.map(async (path) => {
      const { image, small } = bannerOf(path);
      const source = sharp(locate(path));
      const { width, height } = await source.metadata();
      const upright = width < height;
      const flat = path.includes("/exp/") ? "left" : "top";
      const position = upright ? sharp.strategy.attention : flat;
      mkdirSync(dirname(join(dist, image)), { recursive: true });
      await Promise.all([
        source
          .clone()
          .resize(1280, 800, { position })
          .webp({ quality: 80 })
          .toFile(join(dist, image)),
        source
          .clone()
          .resize(720, 450, { position })
          .webp({ quality: 74 })
          .toFile(join(dist, small)),
      ]);
    }),
  );
}

export const resume = {
  file: "/assets/content/resume.pdf",
  picture: "/assets/resume.webp",
  width: 1600,
  height: 2263,
};

export async function drawResume(dist: string): Promise<void> {
  const data = new Uint8Array(readFileSync(locate(resume.file)));
  const pdf = await getDocument({ data, verbosity: 0 }).promise;
  const page = await pdf.getPage(1);
  const { width } = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: resume.width / width });
  const canvas = createCanvas(resume.width, Math.round(viewport.height));
  await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
  await sharp(await canvas.encode("png"))
    .webp({ quality: 88 })
    .toFile(join(dist, resume.picture));
}
