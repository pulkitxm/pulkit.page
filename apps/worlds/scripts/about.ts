import { setLetters } from "./lib/glyphs.ts";
import { hush, say } from "./lib/notch.ts";
import { animate, noise, still } from "./lib/surface.ts";
import { byColor, loadTiles } from "./lib/tiles.ts";

const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

async function startClock(canvas: HTMLCanvasElement): Promise<void> {
  const tiles = await loadTiles();
  const order = byColor(tiles);
  const spots = tiles.map((_, index) => ({ x: noise(index, 3) * 900, y: -60, size: 10 }));
  let hovered = -1;
  animate(canvas, ({ context, width, height, delta }) => {
    const time = clock.format(new Date());
    canvas.setAttribute("aria-label", `It is ${time} in New Delhi`);
    const { cells, columns, rows } = setLetters([time]);
    const size = Math.min(width / (columns - 2), (height * 0.72) / rows);
    const spare = tiles.length - cells.length;
    const step = width / Math.ceil(spare / 3);
    const across = [...cells].sort((left, right) => left.x - right.x);
    let drawn = 0;
    for (const [at, index] of order.entries()) {
      const spot = spots[index];
      const due = Math.floor(((at + 1) / tiles.length) * cells.length) > drawn;
      const cell = due ? across[drawn] : undefined;
      const tile = tiles[index];
      if (!(spot && tile)) {
        continue;
      }
      drawn += Number(due);
      const rest = at - drawn;
      const target = cell
        ? { x: cell.x * size, y: cell.y * size, size }
        : {
            x: Math.floor(rest / 3) * step,
            y: height - ((rest % 3) + 1) * step,
            size: step,
          };
      const pull = still ? 1 : 1 - Math.exp(-delta * (0.004 + noise(index, 5) * 0.004));
      spot.x += (target.x - spot.x) * pull;
      spot.y += (target.y - spot.y) * pull;
      spot.size += (target.size - spot.size) * pull;
      const inset = index === hovered ? -3 : 0.75;
      context.fillStyle = tile.color;
      context.fillRect(
        spot.x + inset,
        spot.y + inset,
        spot.size - inset * 2,
        spot.size - inset * 2,
      );
    }
    return true;
  });
  const find = (event: MouseEvent) => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    return spots.findIndex(
      (spot) => x >= spot.x && x < spot.x + spot.size && y >= spot.y && y < spot.y + spot.size,
    );
  };
  canvas.addEventListener("pointermove", (event) => {
    hovered = find(event);
    const tile = tiles[hovered];
    if (tile) {
      say(tile.title, tile.note, tile.color);
    } else {
      hush();
    }
  });
  canvas.addEventListener("pointerleave", () => {
    hovered = -1;
    hush();
  });
  canvas.addEventListener("click", (event) => {
    const tile = tiles[find(event)];
    if (tile) {
      location.href = tile.href;
    }
  });
}

const face = document.querySelector<HTMLCanvasElement>("[data-clock]");
if (face) {
  startClock(face);
}
