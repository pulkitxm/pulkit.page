import { noise } from "./noise.ts";
import { hush, isQuiet, say } from "./notch.ts";
import { animate, approach, clamp, type Frame, still } from "./surface.ts";
import { createPalette, isDark } from "./theme.ts";
import { drawThumbnail, loadThumbnails, type Tile, thumbnailStyle } from "./tiles.ts";

export interface Spot {
  x: number;
  y: number;
  size: number;
}

interface Board {
  canvas: HTMLCanvasElement;
  tiles: readonly Tile[];
  arrange: (frame: Frame) => readonly (Spot | undefined)[];
  falls?: boolean;
  flat?: boolean;
  raised?: () => number;
  before?: (frame: Frame) => boolean;
  after?: (frame: Frame, color: string) => boolean;
  name?: (
    x: number,
    y: number,
  ) => readonly [title: string, note: string, color: string] | undefined;
}

type Piece = Spot & { lift: number };

const reach = 74;

function openTile(tile: Tile, index: number, { left, top }: DOMRect, spot: Spot): void {
  if (tile.pictured) {
    const ghost = document.createElement("i");
    ghost.className = "ghost";
    ghost.dataset.picture = tile.href;
    ghost.style.cssText = `left:${left + spot.x}px;top:${top + spot.y}px;width:${spot.size}px;height:${spot.size}px;background:${thumbnailStyle(index, spot.size)}`;
    document.body.append(ghost);
  }
  location.href = tile.href;
}

export function startBoard(board: Board): () => void {
  const { canvas, tiles } = board;
  const thumbnails = loadThumbnails();
  const palette = createPalette(tiles.map((tile) => tile.heat));
  const pointer = { x: -999, y: -999 };
  const pieces: Piece[] = [];
  let hovered = -1;
  let naming = "";

  const find = (x: number, y: number) => {
    let best = -1;
    let nearest = 12;
    for (const [index, piece] of pieces.entries()) {
      const half = piece.size / 2;
      const across = Math.max(0, Math.abs(piece.x + half - x) - half);
      const down = Math.max(0, Math.abs(piece.y + half - y) - half);
      const away = Math.hypot(across, down);
      if (away < nearest && piece.size > 1) {
        best = index;
        nearest = away;
      }
    }
    return best;
  };

  const point = () => {
    const away = pointer.x < -900 || isQuiet();
    const named = away ? undefined : board.name?.(pointer.x, pointer.y);
    hovered = named || away ? -1 : find(pointer.x, pointer.y);
    const tile = tiles[hovered];
    const [title, note, color] =
      named ?? (tile ? [tile.title, tile.note, palette()[hovered] ?? ""] : ["", "", ""]);
    const key = title + note;
    if (key === naming) {
      return;
    }
    naming = key;
    document.documentElement.classList.toggle("pointing", hovered >= 0);
    if (title) {
      say(title, note, color);
    } else {
      hush();
    }
  };

  const halos = [new OffscreenCanvas(1, 1), new OffscreenCanvas(1, 1)];
  const glow = ({ context, width, height }: Frame) => {
    let source: CanvasImageSource = canvas;
    for (const [index, halo] of halos.entries()) {
      const shrink = 14 * (index + 1);
      [halo.width, halo.height] = [Math.ceil(width / shrink), Math.ceil(height / shrink)];
      halo.getContext("2d")?.drawImage(source, 0, 0, halo.width, halo.height);
      source = halo;
    }
    context.globalCompositeOperation = "destination-over";
    context.globalAlpha = 0.34;
    context.drawImage(source, 0, 0, width, height);
    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
  };

  const drop = ({ width, height }: Pick<Frame, "width" | "height">) => {
    const kept = document.querySelector<HTMLElement>(".ghost")?.dataset.picture;
    for (const [index, tile] of tiles.entries()) {
      const piece = pieces[index];
      if (!(piece && tile.href === kept)) {
        pieces[index] = {
          x: noise(index, 1) * width,
          y: -40 - noise(index, 2) * height * 0.9,
          size: 14,
          lift: 0,
        };
      }
    }
  };

  const wake = animate(canvas, (frame) => {
    const { context, delta, width, height } = frame;
    const targets = board.arrange(frame);
    const colors = palette();
    const settle = still || (!board.falls && pieces.length === 0);
    if (pieces.length === 0) {
      drop({ width, height });
    }
    let moving = board.before?.(frame) ?? false;
    const raised = board.raised?.() ?? -1;
    for (const [index, piece] of pieces.entries()) {
      const target = targets[index];
      if (!target) {
        continue;
      }
      const share = settle ? 1 : 1 - Math.exp(-delta * (0.0056 + noise(index, 7) * 0.0055));
      piece.x = approach(piece.x, target.x, share);
      piece.y = approach(piece.y, target.y, share);
      piece.size = approach(piece.size, target.size, share);
      const half = piece.size / 2;
      const away = Math.hypot(piece.x + half - pointer.x, piece.y + half - pointer.y);
      const goal = index === hovered || index === raised ? 1 : clamp(1 - away / reach) * 0.5;
      piece.lift = approach(piece.lift, goal, still ? 1 : 1 - Math.exp(-delta * 0.014));
      moving ||= piece.x !== target.x || piece.y !== target.y || piece.lift !== goal;
    }
    point();

    const dark = isDark();
    const { a: ratio } = context.getTransform();
    const snap = (value: number) => Math.round(value * ratio) / ratio;
    const paint = (index: number) => {
      const [piece, tile] = [pieces[index], tiles[index]];
      if (!(piece && tile)) {
        return;
      }
      const grow = piece.lift > 0.5 ? (piece.lift - 0.5) * Math.max(52, piece.size * 1.6) : 0;
      const gap = Math.max(1 / ratio, snap(piece.size * 0.08));
      const x = snap(Math.max(0, Math.min(width - piece.size - grow, piece.x - grow / 2)));
      const y = snap(
        piece.y - grow / 2 - Math.max(0, grow / 2 - Math.max(0, height - piece.y - piece.size)),
      );
      const size = snap(x + piece.size + grow) - x - gap;
      if (size <= 0) {
        return;
      }
      context.fillStyle = colors[index] ?? "gray";
      context.fillRect(x, y, size, size);
      context.globalAlpha = 1;
      if (tile.pictured && piece.lift > 0.03 && thumbnails.naturalWidth > 0) {
        context.globalAlpha = clamp(piece.lift * 3);
        drawThumbnail(context, thumbnails, index, [x, y, size]);
        context.globalAlpha = 1;
      }
    };
    for (const index of pieces.keys()) {
      if (index !== hovered && index !== raised) {
        paint(index);
      }
    }
    paint(raised);
    paint(hovered);
    if (dark && !board.flat) {
      glow(frame);
    }
    return (board.after?.(frame, colors[hovered] ?? "") ?? false) || moving;
  });
  thumbnails.addEventListener("load", wake);

  document.addEventListener(
    "pointermove",
    (event) => {
      const box = canvas.getBoundingClientRect();
      const covered = (event.target as Element).closest("a, button, header, dialog, input, select");
      const outside = event.clientY < box.top - 12 || event.clientY > box.bottom + 12;
      const next = covered || outside || event.pointerType === "touch" ? -999 : event.clientX;
      if (next < -900 && pointer.x < -900) {
        return;
      }
      pointer.x = next < -900 ? next : next - box.left;
      pointer.y = event.clientY - box.top;
      wake();
    },
    { passive: true },
  );
  document.addEventListener("click", (event) => {
    const box = canvas.getBoundingClientRect();
    if ((event.target as Element).closest("a, button, header, dialog, input, select, label")) {
      return;
    }
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    const named = board.name?.(x, y);
    if (named) {
      say(...named);
      return;
    }
    const index = find(x, y);
    const [tile, piece] = [tiles[index], pieces[index]];
    if (tile && piece) {
      openTile(tile, index, box, piece);
    }
  });
  document.addEventListener("arrive", () => {
    pointer.x = -999;
    if (board.falls && !still) {
      drop({ width: canvas.clientWidth, height: canvas.clientHeight });
    }
  });
  return wake;
}
