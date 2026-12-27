import { clamp, noise } from "./surface.ts";

const columns = 8;
const rows = 5;
const depth = 4;

export interface Picture {
  image: HTMLImageElement;
  levels: Uint8ClampedArray[];
}

export type Box = readonly [x: number, y: number, width: number, height: number];

export async function loadPicture(source: string): Promise<Picture> {
  const image = new Image();
  image.src = source;
  await image.decode();
  const levels = Array.from({ length: depth }, (_, level) => {
    const canvas = document.createElement("canvas");
    canvas.width = columns * 2 ** level;
    canvas.height = rows * 2 ** level;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      return new Uint8ClampedArray(canvas.width * canvas.height * 4);
    }
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return context.getImageData(0, 0, canvas.width, canvas.height).data;
  });
  return { image, levels };
}

export function drawPicture(
  context: CanvasRenderingContext2D,
  { image, levels }: Picture,
  [left, top, width, height]: Box,
  progress: number,
): void {
  if (progress >= 1) {
    context.drawImage(image, left, top, width, height);
    return;
  }
  const cell = (level: number, x: number, y: number, ripeness: number) => {
    const across = columns * 2 ** level;
    const down = rows * 2 ** level;
    const cellLeft = left + (x / across) * width;
    const cellTop = top + (y / down) * height;
    if (level === depth) {
      context.drawImage(
        image,
        (x / across) * image.naturalWidth,
        (y / down) * image.naturalHeight,
        image.naturalWidth / across,
        image.naturalHeight / down,
        cellLeft,
        cellTop,
        width / across + 0.5,
        height / down + 0.5,
      );
      return;
    }
    if (ripeness > level + noise(x + level * 31, y) * 0.95) {
      for (let part = 0; part < 4; part += 1) {
        cell(level + 1, x * 2 + (part % 2), y * 2 + (part >> 1), ripeness);
      }
      return;
    }
    const at = (y * across + x) * 4;
    const data = levels[level];
    context.fillStyle = `rgb(${data?.[at]} ${data?.[at + 1]} ${data?.[at + 2]})`;
    context.fillRect(cellLeft, cellTop, width / across + 0.5, height / down + 0.5);
  };
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const away = Math.hypot((x + 0.5) / columns - 0.5, ((y + 0.5) / rows - 0.5) * 0.7);
      const start = away * 0.5 + noise(x, y) * 0.12;
      const local = clamp((progress - start) / 0.52);
      cell(0, x, y, local * (depth + 0.05));
    }
  }
}
