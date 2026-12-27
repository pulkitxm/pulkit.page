import { mkdirSync, readFileSync } from "node:fs";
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

interface Block {
  lines: string[];
  points: number;
}

const size = { width: 1200, height: 630 };
const left = 88;
const room = 552;
const textTop = 158;
const textBottom = 472;
const portraitLeft = 630;
const light = { x: 400, y: 230, width: 420, height: 560, fall: 1 };
const brightest = 205;
const exposure = 1.35;
const colors = {
  background: "#0c0c0c",
  ink: "#f4f4f2",
  label: "#d2d2ce",
  soft: "#a8a8a4",
  rule: "#5f5f5d",
};
const fontPixel = 0.038;
const titleSizes = [5, 4, 3, 2, 1.5].map((pixels) => pixels / fontPixel);
const shortestLine = 0.35;
const capHeight = 0.722;
const titleStep = 1.06;
const noteStep = 1.36;
const noteGap = { title: 0.2, note: 1.4 };
const mostNoteLines = 3;
const noteSizes = { most: 36, usual: 28, least: 24 };
const together = 4;
const assets = join(import.meta.dir, "../assets");
export const categories = {
  [directoryPath]: "Claude directory",
  "/projects/": "Projects",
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

function balancedLines(context: SKRSContext2D, text: string): string[] {
  const words = text.split(/\s+/);
  const split = (start: number, count: number): { lines: string[]; waste: number } => {
    let best = { lines: [words.slice(start).join(" ")], waste: Number.POSITIVE_INFINITY };
    const lastEnd = words.length - count + 1;
    for (let end = count === 1 ? words.length : start + 1; end <= lastEnd; end += 1) {
      const line = words.slice(start, end).join(" ");
      const spare = room - context.measureText(line).width;
      if (spare < 0) {
        break;
      }
      const rest = count === 1 ? { lines: [], waste: 0 } : split(end, count - 1);
      const waste = spare ** 2 + rest.waste;
      if (waste < best.waste) {
        best = { lines: [line, ...rest.lines], waste };
      }
    }
    return best;
  };
  const lines = linesOf(context, text);
  const balanced = split(0, lines.length);
  return Number.isFinite(balanced.waste) ? balanced.lines : lines;
}

function fitNote(context: SKRSContext2D, note: string, points: number): Block {
  context.font = `${points}px "Geist"`;
  const lines = linesOf(context, note);
  if (lines.length <= mostNoteLines) {
    return { lines: balancedLines(context, note), points };
  }
  const kept = lines.slice(0, mostNoteLines).join(" ");
  const end = kept.lastIndexOf(". ");
  if (end > 40) {
    return { lines: balancedLines(context, kept.slice(0, end + 1)), points };
  }
  if (points > noteSizes.least) {
    return fitNote(context, note, points - 1);
  }
  return { lines: balancedLines(context, kept.replace(/\W*\s\S*$/, "\u2026")), points };
}

function gapOf(title: Block, note: Block): number {
  return title.points * noteGap.title + note.points * noteGap.note;
}

function heightOf(title: Block, note: Block): number {
  return (
    title.points * (capHeight + (title.lines.length - 1) * titleStep) +
    gapOf(title, note) +
    note.points * (note.lines.length - 1) * noteStep
  );
}

function drawLine(context: SKRSContext2D, line: string, y: number): void {
  context.fillText(line, left + Math.round(context.measureText(line).actualBoundingBoxLeft), y);
}

function fitText(context: SKRSContext2D, title: string, note: string) {
  const layouts = titleSizes.map((points) => {
    const noteSize = Math.round(Math.min(noteSizes.most, Math.max(noteSizes.usual, points * 0.3)));
    const small = fitNote(context, note, noteSize);
    context.font = `${points}px "Geist Pixel"`;
    const heading = { lines: balancedLines(context, title), points };
    const widths = heading.lines.map((line) => context.measureText(line).width);
    const widest = Math.max(...widths);
    const uneven = Math.min(...widths) < widest * shortestLine;
    return { heading, small, awkward: uneven || widest > room, height: heightOf(heading, small) };
  });
  const fitting = layouts.find(({ awkward, height }) => !awkward && height <= textBottom - textTop);
  return fitting ?? layouts.at(-1);
}

function smooth(value: number): number {
  const held = Math.min(1, Math.max(0, value));
  return held * held * (3 - 2 * held);
}

async function drawPortrait(context: SKRSContext2D): Promise<void> {
  const side = size.height;
  const greys = await sharp(themeFile("og/portrait.jpg"))
    .resize(side, side, { kernel: "lanczos3" })
    .greyscale()
    .raw()
    .toBuffer();
  const area = context.getImageData(portraitLeft, 0, size.width - portraitLeft, side);
  const dark = area.data[0] ?? 0;
  for (let index = 0; index < area.width * side; index += 1) {
    const x = index % area.width;
    const y = Math.floor(index / area.width);
    const reach = Math.hypot((x - light.x) / light.width, (y - light.y) / light.height);
    const lit = brightest * Math.tanh(((greys[y * side + x] ?? 0) * exposure) / brightest);
    const value = dark + Math.max(0, lit - dark) * smooth((1 - reach) / light.fall);
    area.data.fill(value + noise(x, y) - 0.5, index * 4, index * 4 + 3);
  }
  context.putImageData(area, portraitLeft, 0);
}

async function drawBase(): Promise<Buffer> {
  const canvas = createCanvas(size.width, size.height);
  const context = canvas.getContext("2d");
  context.fillStyle = colors.background;
  context.fillRect(0, 0, size.width, size.height);
  await drawPortrait(context);
  const mark = readFileSync(join(assets, "favicon.svg"), "utf8").replace(/<path fill="#000".*/, "");
  context.drawImage(await loadImage(Buffer.from(mark)), left - 18, 62, 64, 64);
  context.fillStyle = colors.rule;
  context.fillRect(left, 519, 80, 2);
  context.fillStyle = colors.soft;
  context.font = '22px "Geist"';
  const place = [profile.location, profile.employer, new URL(profile.url).host].join("  \u00b7  ");
  context.fillText(place, left, 565);
  return canvas.encode("png");
}

export async function drawCards(cards: readonly Card[], dist: string): Promise<void> {
  const base = await loadImage(await drawBase());
  const draw = async ({ path, title, note }: Card) => {
    const file = join(dist, cardOf(path));
    const canvas = createCanvas(size.width, size.height);
    const context = canvas.getContext("2d");
    const category = Object.entries(categories).find(
      ([start]) => path !== start && path.startsWith(start),
    )?.[1];
    context.drawImage(base, 0, 0);
    context.fillStyle = colors.label;
    context.font = `${1 / fontPixel}px "Geist Pixel"`;
    context.fillText(category ?? "Portfolio", left + 46, 103);
    const fitted = fitText(context, title, note);
    if (fitted) {
      const { heading, small, height } = fitted;
      const top = textTop + (textBottom - textTop - height) / 2;
      let y = Math.round(top + heading.points * capHeight);
      context.fillStyle = colors.ink;
      context.font = `${heading.points}px "Geist Pixel"`;
      for (const line of heading.lines) {
        drawLine(context, line, y);
        y += Math.round(heading.points * titleStep);
      }
      y += Math.round(gapOf(heading, small) - heading.points * titleStep);
      context.fillStyle = colors.soft;
      context.font = `${small.points}px "Geist"`;
      for (const line of small.lines) {
        drawLine(context, line, y);
        y += Math.round(small.points * noteStep);
      }
    }
    mkdirSync(dirname(file), { recursive: true });
    await sharp(await canvas.encode("png"))
      .jpeg({ quality: 90, mozjpeg: true })
      .toFile(file);
  };
  for (let start = 0; start < cards.length; start += together) {
    await Promise.all(cards.slice(start, start + together).map(draw));
  }
}
