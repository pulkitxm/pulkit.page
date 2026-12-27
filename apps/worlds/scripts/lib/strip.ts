import { hush, say } from "./notch.ts";
import { animate, still } from "./surface.ts";
import { drawThumbnail, loadThumbnails, loadTiles, type Tile } from "./tiles.ts";

function layOut(count: number, width: number) {
  const target = width > 700 ? 24 : 17;
  const columns = Math.max(1, Math.floor(width / target));
  return { columns, size: width / columns, rows: Math.ceil(count / columns) };
}

function draw(canvas: HTMLCanvasElement, tiles: readonly Tile[]): void {
  const thumbnails = loadThumbnails();
  const lifts = tiles.map(() => 0);
  let hovered = -1;
  const setHeight = () => {
    const { rows, size } = layOut(tiles.length, canvas.clientWidth);
    canvas.style.height = `${rows * size}px`;
  };
  setHeight();
  addEventListener("resize", setHeight);
  const wake = animate(canvas, ({ context, width, delta }) => {
    const { columns, size } = layOut(tiles.length, width);
    let moving = false;
    const paint = (index: number) => {
      const tile = tiles[index];
      const lift = lifts[index] ?? 0;
      if (!tile) {
        return;
      }
      const here = tile.href === location.pathname;
      const inset = here ? 0 : 0.75 - lift * 4;
      const x = (index % columns) * size + inset;
      const y = Math.floor(index / columns) * size + inset;
      context.fillStyle = tile.color;
      context.fillRect(x, y, size - inset * 2, size - inset * 2);
      if (lift > 0.03 && thumbnails.complete && tile.image) {
        context.globalAlpha = lift;
        drawThumbnail(context, thumbnails, index, [x, y, size - inset * 2]);
        context.globalAlpha = 1;
      }
      if (here) {
        context.strokeStyle = "#17191c";
        context.lineWidth = 3;
        context.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3);
        context.strokeStyle = "#fff";
        context.lineWidth = 1.5;
        context.strokeRect(x + 3.75, y + 3.75, size - 7.5, size - 7.5);
      }
    };
    for (const index of tiles.keys()) {
      const goal = Number(index === hovered);
      const lift = lifts[index] ?? 0;
      const next = still ? goal : lift + (goal - lift) * (1 - Math.exp(-delta * 0.016));
      lifts[index] = Math.abs(goal - next) < 0.01 ? goal : next;
      moving ||= lifts[index] !== goal;
      if (index !== hovered) {
        paint(index);
      }
    }
    paint(hovered);
    return moving;
  });
  thumbnails.addEventListener("load", wake);

  const find = (event: PointerEvent | MouseEvent) => {
    const box = canvas.getBoundingClientRect();
    const { columns, size } = layOut(tiles.length, box.width);
    const column = Math.min(columns - 1, Math.floor((event.clientX - box.left) / size));
    return Math.floor((event.clientY - box.top) / size) * columns + column;
  };
  canvas.addEventListener("pointermove", (event) => {
    hovered = find(event);
    const tile = tiles[hovered];
    if (tile) {
      say(tile.title, tile.note, tile.color);
    } else {
      hush();
    }
    wake();
  });
  canvas.addEventListener("pointerleave", () => {
    hovered = -1;
    hush();
    wake();
  });
  canvas.addEventListener("click", (event) => {
    const tile = tiles[find(event)];
    if (tile) {
      location.href = tile.href;
    }
  });
}

export async function startStrip(canvas: HTMLCanvasElement): Promise<void> {
  const tiles = await loadTiles();
  draw(
    canvas,
    tiles.filter((tile) => tile.image),
  );
}
