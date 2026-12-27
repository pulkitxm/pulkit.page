export interface Tile {
  title: string;
  note: string;
  href: string;
  shelf: string;
  color: string;
  image?: string;
}

const atlasColumns = 16;
const thumbnail = 56;

export async function loadTiles(): Promise<Tile[]> {
  const response = await fetch("/tiles.json");
  return response.json();
}

export function loadThumbnails(): HTMLImageElement {
  const image = new Image();
  image.src = "/assets/tiles/thumbnails.webp";
  return image;
}

export function drawThumbnail(
  context: CanvasRenderingContext2D,
  atlas: HTMLImageElement,
  index: number,
  [x, y, size]: readonly [number, number, number],
): void {
  context.drawImage(
    atlas,
    (index % atlasColumns) * thumbnail,
    Math.floor(index / atlasColumns) * thumbnail,
    thumbnail,
    thumbnail,
    x,
    y,
    size,
    size,
  );
}

export function byColor(tiles: readonly Tile[]): number[] {
  const key = (tile: Tile) => {
    const [light = 0, chroma = 0, hue = 0] = (tile.color.match(/[\d.]+/g) ?? []).map(Number);
    return chroma < 0.05 ? light - 1 : hue + light / 10;
  };
  return tiles
    .map((tile, index) => ({ index, value: key(tile) }))
    .sort((left, right) => left.value - right.value)
    .map(({ index }) => index);
}
