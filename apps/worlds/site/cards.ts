import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { escapeHtml } from "@pulkit/shared/html";
import sharp from "sharp";
import { noise } from "../scripts/lib/noise.ts";
import { locate } from "./mounts.ts";

export interface Card {
  path: string;
  title: string;
  note: string;
  image?: string;
}

const size = { width: 1200, height: 630 };
const tile = 30;
const ramp = ["#2c2c2b", "#414140", "#5f5f5d", "#858583", "#afafac", "#d6d6d3", "#fcfcfa"];
const fonts = join(import.meta.dir, "../assets/fonts");

export function cardOf(path: string): string {
  return `/assets/cards/${path.replaceAll("/", " ").trim().replaceAll(" ", "-") || "home"}.jpg`;
}

async function write(text: string, font: "geist" | "geist-pixel", points: number, color: string) {
  const family = font === "geist" ? "Geist," : "Geist Pixel Square,";
  return await sharp({
    text: {
      text: `<span foreground="${color}">${escapeHtml(text)}</span>`,
      font: `${family} ${points}`,
      fontfile: join(fonts, `${font}.woff2`),
      width: size.width - 160,
      rgba: true,
      wrap: "word",
      spacing: 6,
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
}

function tiles(): Buffer {
  const columns = size.width / tile;
  const cells = Array.from({ length: columns }, (_, column) =>
    Array.from({ length: 1 + Math.floor(noise(column, 3) ** 2 * 7) }, (__, row) => {
      const color = ramp[Math.floor(((column + noise(column, row)) / (columns + 1)) * ramp.length)];
      return `<rect x="${column * tile + 1}" y="${tile * 8 - (row + 1) * tile + 1}" width="${tile - 2}" height="${tile - 2}" fill="${color}"/>`;
    }).join(""),
  );
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${tile * 8}">${cells.join("")}</svg>`,
  );
}

async function draw({ path, title, note, image }: Card, dist: string): Promise<void> {
  const file = join(dist, cardOf(path));
  mkdirSync(dirname(file), { recursive: true });
  if (image) {
    await sharp(locate(image))
      .resize({ ...size, fit: "cover", position: "top" })
      .flatten({ background: "#0c0c0c" })
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(file);
    return;
  }
  const [heading, detail] = await Promise.all([
    write(title, "geist-pixel", title.length > 44 ? 50 : 64, "#f4f4f2"),
    write(
      note.length > 130 ? `${note.slice(0, note.lastIndexOf(" ", 127))}...` : note,
      "geist",
      25,
      "#a2a29e",
    ),
  ]);
  await sharp({ create: { ...size, channels: 3, background: "#0c0c0c" } })
    .composite([
      { input: heading.data, left: 80, top: 90 },
      { input: detail.data, left: 80, top: 90 + heading.info.height + 34 },
      { input: tiles(), left: 0, top: size.height - tile * 8 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(file);
}

export async function drawCards(cards: readonly Card[], dist: string): Promise<void> {
  const queue = [...cards];
  const worker = async () => {
    for (let card = queue.shift(); card; card = queue.shift()) {
      await draw(card, dist);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}
