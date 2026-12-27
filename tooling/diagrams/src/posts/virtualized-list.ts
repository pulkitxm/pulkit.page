import type { Drawings } from "../lib/sketch.ts";

const rows = 12;
const pitch = 32;
const shown = 4;
const reach = rows - shown - 2;

export const virtualizedList: Drawings = {
  example: {
    frames: 50,
    delay: 80,
    draw(s, progress) {
      const scrolled = 1 + (reach * (1 - Math.cos(progress * Math.PI * 2))) / 2;
      const first = Math.floor(scrolled);
      s.group(0, scrolled * pitch - 6, 300, shown * pitch + 8);
      for (let row = 0; row < rows; row += 1) {
        const y = row * pitch;
        const visible = row > scrolled - 1 && row < scrolled + shown;
        const ready = row === first - 1 || row === first + shown;
        const waiting = ready ? 1 : 0;
        s.tile(20, y, 260, visible ? 4 : waiting, visible || ready ? `Row ${row + 41}` : "", 28);
      }
      s.title(380, 84, "10,000 rows", "start");
      s.tile(380, 144, 24, 4);
      s.text(420, 156, "on screen", { anchor: "start" });
      s.tile(380, 192, 24, 1);
      s.text(420, 204, "ready, just outside", { anchor: "start" });
      s.tile(380, 240, 24, 0);
      s.text(420, 252, "not in the page", { anchor: "start" });
    },
  },
};
