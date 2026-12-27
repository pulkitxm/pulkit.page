import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createCanvas, GlobalFonts, loadImage, type SKRSContext2D } from "@napi-rs/canvas";
import profile from "@pulkit/profile";
import { themeFile } from "@pulkit/theme/files";
import sharp from "sharp";
import { noise } from "../scripts/lib/noise.ts";
import { directoryPath } from "./builds.ts";

export interface Card {
  path: string;
  title: string;
  note: string;
}

const size = { width: 1200, height: 630 };
const left = 84;
const room = 520;
const tile = 30;
const portraitLeft = 600;
const colors = { background: "#0c0c0c", ink: "#f4f4f2", soft: "#a2a29e" };
const ramp = ["#3b3b3a", "#5f5f5d", "#858583", "#b9b9b6", "#f4f4f2"];
const titleSizes = [116, 100, 88, 76, 66, 58, 50, 44, 38];
const mostNoteLines = 3;
const together = 4;
const assets = join(import.meta.dir, "../assets");
const categories = {
  [directoryPath]: "Claude directory",
  "/projects/": "Builds",
  "/writing/": "Writing",
  "/events/": "Events",
  "/exp/": "Experience",
};

for (const [file, family] of [
  ["geist", "Geist"],
  ["geist-pixel", "Geist Pixel"],
] as const) {
  if (!GlobalFonts.registerFromPath(join(assets, `fonts/${file}.woff2`), family)) {
    throw new Error(`Cannot load the ${family} font for the share cards`);
  }
}

export function cardOf(path: string): string {
  return `/assets/cards/${path.replaceAll("/", " ").trim().replaceAll(" ", "-") || "home"}.jpg`;
}

function linesOf(context: SKRSContext2D, text: string): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const longer = `${lines.at(-1) ?? ""} ${word}`.trim();
    if (lines.length > 0 && context.measureText(longer).width <= room) {
      lines[lines.length - 1] = longer;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

function fitTitle(context: SKRSContext2D, title: string) {
  for (const points of titleSizes) {
    context.font = `${points}px "Geist Pixel"`;
    const lines = linesOf(context, title);
    const fits = lines.every((line) => context.measureText(line).width <= room);
    if (fits && lines.length * points * 1.08 <= 236) {
      return { points, lines };
    }
  }
  return { points: titleSizes.at(-1) ?? 38, lines: linesOf(context, title) };
}

function fitNote(context: SKRSContext2D, note: string): string[] {
  context.font = '27px "Geist"';
  const lines = linesOf(context, note);
  if (lines.length <= mostNoteLines) {
    return lines;
  }
  const kept = lines.slice(0, mostNoteLines).join(" ");
  const end = kept.lastIndexOf(". ");
  return linesOf(
    context,
    end > 40 ? kept.slice(0, end + 1) : `${kept.slice(0, kept.lastIndexOf(" "))}\u2026`,
  );
}

async function drawBase(): Promise<Buffer> {
  const canvas = createCanvas(size.width, size.height);
  const context = canvas.getContext("2d");
  const portrait = await sharp(themeFile("og/portrait.jpg"))
    .resize(size.height, size.height)
    .greyscale()
    .linear(0.86, -6)
    .png()
    .toBuffer();
  context.fillStyle = colors.background;
  context.fillRect(0, 0, size.width, size.height);
  context.drawImage(await loadImage(portrait), portraitLeft, 0);
  const shade = context.createRadialGradient(925, 270, 190, 925, 270, 470);
  shade.addColorStop(0, "#0c0c0c00");
  shade.addColorStop(0.45, "#0c0c0c66");
  shade.addColorStop(1, "#0c0c0cf2");
  context.fillStyle = shade;
  context.fillRect(portraitLeft, 0, size.height, size.height);
  context.fillStyle = colors.background;
  const columns = 6;
  for (let column = 0; column < columns; column += 1) {
    for (let row = 0; row < size.height / tile; row += 1) {
      const [x, y] = [portraitLeft + column * tile, row * tile];
      const kept = noise(column, row) < ((column + 0.4) / columns) ** 1.3;
      context.fillRect(x, y, kept ? 2 : tile, tile);
      context.fillRect(x, y, tile, kept ? 2 : tile);
    }
  }
  context.drawImage(await loadImage(join(assets, "favicon.svg")), left - 8, 66, 52, 52);
  for (const [index, color] of ramp.entries()) {
    context.fillStyle = color;
    context.fillRect(left + index * 20, 510, 17, 17);
  }
  context.fillStyle = colors.soft;
  context.font = '20px "Geist"';
  const place = [profile.location, profile.employer, new URL(profile.url).host].join("  \u00b7  ");
  context.fillText(place, left, 568);
  return canvas.encode("png");
}

export async function drawCards(cards: readonly Card[], dist: string): Promise<void> {
  const base = await loadImage(await drawBase());
  const draw = async ({ path, title, note }: Card) => {
    const file = join(dist, cardOf(path));
    const canvas = createCanvas(size.width, size.height);
    const context = canvas.getContext("2d");
    const category = Object.entries(categories).find(([start]) => path.startsWith(start))?.[1];
    context.drawImage(base, 0, 0);
    context.fillStyle = colors.soft;
    context.font = '24px "Geist Pixel"';
    context.fillText(category ?? "Portfolio", left + 60, 101);
    const heading = fitTitle(context, title);
    const lines = fitNote(context, note);
    const step = heading.points * 1.08;
    const height = heading.lines.length * step + 14 + lines.length * 37;
    let y = 150 + (340 - height) / 2;
    context.fillStyle = colors.ink;
    context.font = `${heading.points}px "Geist Pixel"`;
    for (const line of heading.lines) {
      context.fillText(line, left, y + heading.points * 0.82);
      y += step;
    }
    context.fillStyle = colors.soft;
    context.font = '27px "Geist"';
    for (const line of lines) {
      context.fillText(line, left, y + 38);
      y += 37;
    }
    mkdirSync(dirname(file), { recursive: true });
    await sharp(await canvas.encode("png"))
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(file);
  };
  for (let start = 0; start < cards.length; start += together) {
    await Promise.all(cards.slice(start, start + together).map(draw));
  }
}
