import { type Spot, startBoard } from "./lib/board.ts";
import { setLetters } from "./lib/glyphs.ts";
import { byHeat, loadTiles } from "./lib/tiles.ts";

const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});
const stripRows = 2;
const stripTile = 18;

async function start(canvas: HTMLCanvasElement): Promise<void> {
  const tiles = await loadTiles();
  const order = byHeat(tiles);
  const { letters = "", detail = "1" } = canvas.dataset;
  const wake = startBoard({
    canvas,
    tiles,
    falls: true,
    flat: true,
    arrange({ width, height }) {
      const text = letters === "clock" ? clock.format(new Date()) : letters;
      const { cells, columns, rows } = setLetters([text], Number(detail));
      const spare = tiles.length - cells.length;
      const stripColumns = Math.min(Math.floor(spare / stripRows), Math.ceil(width / stripTile));
      const shown = stripColumns * stripRows;
      const step = width / stripColumns;
      const size = Math.min(width / columns, (height - step * (stripRows + 1)) / rows);
      const across = [...cells].sort((left, right) => left.x - right.x || left.y - right.y);
      const spots: Spot[] = [];
      let drawn = 0;
      for (const [at, index] of order.entries()) {
        const due = Math.floor(((at + 1) / tiles.length) * cells.length) > drawn;
        const cell = due ? across[drawn] : undefined;
        drawn += Number(due);
        const rest = Math.floor(((at - drawn) * shown) / spare);
        spots[index] = cell
          ? { x: cell.x * size, y: cell.y * size, size }
          : {
              x: Math.floor(rest / stripRows) * step,
              y: height - ((rest % stripRows) + 1) * step,
              size: step,
            };
      }
      return spots;
    },
  });
  if (letters === "clock") {
    setInterval(wake, 1000);
  }
}

for (const canvas of document.querySelectorAll<HTMLCanvasElement>("[data-letters]")) {
  start(canvas);
}

for (const share of document.querySelectorAll<HTMLElement>("[data-share]")) {
  const parts = [...share.querySelectorAll<HTMLElement | SVGElement>("[data-part]")];
  const light = (event: Event) => {
    const target = event.type === "pointerleave" ? null : (event.target as Element);
    const chosen = target?.closest<HTMLElement | SVGElement>("[data-part]")?.dataset.part;
    for (const part of parts) {
      part.toggleAttribute("data-lit", part.dataset.part === chosen);
    }
  };
  share.addEventListener("pointerover", light);
  share.addEventListener("pointerleave", light);
}
