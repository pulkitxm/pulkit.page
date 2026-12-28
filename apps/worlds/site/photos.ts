import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { repositoryRoot } from "@pulkit/shared/repository";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import sharp from "sharp";
import { type Markup, raw } from "./html.ts";
import { locate } from "./mounts.ts";

const rowShape = 3.3;
const folder = join(repositoryRoot, "apps/page/assets/content");

export function smallPhoto(path: string): string {
  return path.replace("/assets/content/", "/assets/small/");
}

export function tinyPhoto(path: string): string {
  return path.replace("/assets/content/", "/assets/tiny/");
}

export function wallPhoto(path: string): string {
  return path.replace("/assets/content/", "/assets/wall/");
}

export function wallPicture(path: string, sizes: string): Markup {
  return raw(
    `src="${smallPhoto(path)}" srcset="${wallPhoto(path)} 360w, ${tinyPhoto(path)} 540w, ${smallPhoto(path)} 840w" sizes="${sizes}"`,
  );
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
  const files = ["events", "designs"].flatMap((name) =>
    readdirSync(join(folder, name), { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".webp"))
      .map((file) => `${name}/${file}`),
  );
  await Promise.all(
    [...files, "pulkit-portrait.webp"].map(async (file) => {
      const path = `/assets/content/${file}`;
      await Promise.all(
        [
          { output: join(dist, smallPhoto(path)), width: 840, quality: 66 },
          { output: join(dist, tinyPhoto(path)), width: 540, quality: 62 },
          { output: join(dist, wallPhoto(path)), width: 360, quality: 58 },
        ].map(async ({ output, width, quality }) => {
          mkdirSync(dirname(output), { recursive: true });
          await sharp(locate(path))
            .resize({ width, withoutEnlargement: true })
            .webp({ quality })
            .toFile(output);
        }),
      );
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
      const flat = path.includes("/exp") ? "left" : "top";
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
          .resize(840, 525, { position })
          .webp({ quality: 58, effort: 6 })
          .toFile(join(dist, small)),
      ]);
    }),
  );
}

export const resume = {
  file: "/assets/content/resume.pdf",
  picture: "/assets/resume.webp",
  medium: "/assets/resume-medium.avif",
  small: "/assets/resume-small.avif",
  width: 1600,
  height: 2071,
};

export async function drawResume(dist: string): Promise<void> {
  const data = new Uint8Array(readFileSync(locate(resume.file)));
  const pdf = await getDocument({ data, verbosity: 0 }).promise;
  const page = await pdf.getPage(1);
  const { width } = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: resume.width / width });
  const height = Math.round(viewport.height);
  if (height !== resume.height) {
    throw new Error(`The résumé is ${height} tall, but its page reserves ${resume.height}`);
  }
  const canvas = createCanvas(resume.width, height);
  await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
  const drawn = sharp(await canvas.encode("png"));
  await Promise.all([
    drawn.clone().webp({ quality: 88 }).toFile(join(dist, resume.picture)),
    drawn.clone().resize(1000).avif({ quality: 50, effort: 6 }).toFile(join(dist, resume.medium)),
    drawn.clone().resize(700).avif({ quality: 40, effort: 6 }).toFile(join(dist, resume.small)),
  ]);
}
