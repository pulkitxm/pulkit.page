export interface Tile {
  title: string;
  note: string;
  href: string;
  heat: number;
  pictured: boolean;
}

const atlas = "/assets/covers/thumbnails.webp";
const atlasColumns = 16;
const thumbnail = 56;

export async function loadTiles(): Promise<Tile[]> {
  const response = await fetch("/tiles.json");
  return response.json();
}

export function loadThumbnails(): HTMLImageElement {
  const image = new Image();
  const load = () => {
    image.src = atlas;
  };
  if (document.readyState === "complete") {
    load();
  } else {
    addEventListener("load", load, { once: true });
  }
  return image;
}

function cell(index: number) {
  return { column: index % atlasColumns, row: Math.floor(index / atlasColumns) };
}

export function drawThumbnail(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  index: number,
  [x, y, size]: readonly [number, number, number],
): void {
  const { column, row } = cell(index);
  context.drawImage(
    image,
    column * thumbnail,
    row * thumbnail,
    thumbnail,
    thumbnail,
    x,
    y,
    size,
    size,
  );
}

export function thumbnailStyle(index: number, size: number): string {
  const { column, row } = cell(index);
  return `url(${atlas}) ${-column * size}px ${-row * size}px / ${atlasColumns * size}px auto`;
}

export function byHeat(tiles: readonly Tile[]): number[] {
  return tiles
    .map((tile, index) => ({ index, heat: tile.heat }))
    .sort((left, right) => left.heat - right.heat)
    .map(({ index }) => index);
}
