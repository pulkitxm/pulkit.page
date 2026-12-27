import { blaze } from "./heat.ts";
import { noise } from "./noise.ts";
import { clamp, type Frame, still } from "./surface.ts";
import { isDark } from "./theme.ts";

interface Activity {
  from: string;
  days: number[];
}

interface Field {
  key: string;
  columns: number;
  rows: number;
  size: number;
  days: Int16Array;
}

const dayName = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

function toBytes(colors: readonly string[]): Uint8ClampedArray {
  const canvas = new OffscreenCanvas(colors.length, 1);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  for (const [index, color] of colors.entries()) {
    if (context) {
      context.fillStyle = color;
      context.fillRect(index, 0, 1, 1);
    }
  }
  return context?.getImageData(0, 0, colors.length, 1).data ?? new Uint8ClampedArray();
}

function layOut(days: readonly number[], width: number, height: number, hole: DOMRect): Field {
  const total = days.reduce((sum, count) => sum + count, 0);
  let size = Math.sqrt((width * height) / total) + 0.5;
  let cells: number[] = [];
  let [columns, rows] = [0, 0];
  while (cells.length < total && size > 1) {
    size -= 0.05;
    columns = Math.ceil(width / size);
    rows = Math.ceil(height / size);
    cells = [];
    for (let column = 0; column < columns; column += 1) {
      for (let row = 0; row < rows; row += 1) {
        const [x, y] = [(column + 0.5) * size, (row + 0.5) * size];
        if (x < hole.left || x > hole.right || y < hole.top || y > hole.bottom) {
          cells.push(row * columns + column);
        }
      }
    }
  }
  const field = new Int16Array(columns * rows).fill(-1);
  let at = 0;
  for (const [day, count] of days.entries()) {
    for (let part = 0; part < count; part += 1) {
      const cell = cells[at];
      if (cell !== undefined) {
        field[cell] = day;
      }
      at += 1;
    }
  }
  return { key: "", columns, rows, size, days: field };
}

export async function loadActivity() {
  const response = await fetch("/activity.json");
  const { from, days }: Activity = await response.json();
  const most = Math.sqrt(Math.max(...days));
  const amounts = days.map((count) => clamp(0.18 + 0.86 * (Math.sqrt(count) / most)));
  const shades = [false, true].map((dark) => toBytes(amounts.map((amount) => blaze(amount, dark))));
  const sheet = new OffscreenCanvas(1, 1);
  const pen = sheet.getContext("2d");
  let field: Field | undefined;
  let shown = 0;

  const dayAt = (x: number, y: number) => {
    if (!field || shown < 0.9) {
      return -1;
    }
    const cell =
      Math.floor(y / field.size) * field.columns +
      Math.min(field.columns - 1, Math.floor(x / field.size));
    return field.days[cell] ?? -1;
  };

  return {
    name(x: number, y: number): readonly [string, string, string] | undefined {
      const day = dayAt(x, y);
      if (day < 0) {
        return undefined;
      }
      const count = days[day] ?? 0;
      const date = new Date(Date.parse(from) + day * 86_400_000);
      return [
        dayName.format(date),
        `${count.toLocaleString("en-US")} ${count === 1 ? "contribution" : "contributions"}`,
        blaze(amounts[day] ?? 0, true),
      ];
    },
    get shown() {
      return shown;
    },
    draw(
      { context, width, height, delta }: Frame,
      active: boolean,
      hole: DOMRect,
      pointer: { x: number; y: number },
    ): boolean {
      const goal = Number(active);
      const pace = active ? delta / 1700 : -delta / 700;
      shown = still ? goal : clamp(shown + pace);
      if (shown === 0 || !pen) {
        return false;
      }
      const key = [width, height, hole.left, hole.top, hole.right, hole.bottom]
        .map(Math.round)
        .join();
      if (field?.key !== key && active) {
        field = { ...layOut(days, width, height, hole), key };
        [sheet.width, sheet.height] = [field.columns, field.rows];
      }
      if (!field) {
        return false;
      }
      const { columns, rows, size } = field;
      const image = pen.createImageData(columns, rows);
      const shade = shades[Number(isDark())] ?? new Uint8ClampedArray();
      const chosen = dayAt(pointer.x, pointer.y);
      for (const [cell, day] of field.days.entries()) {
        if (day < 0) {
          continue;
        }
        const column = cell % columns;
        const row = Math.floor(cell / columns);
        const grain = noise(column, row);
        const due = (column / columns) * 0.55 + grain * 0.3;
        const alpha = clamp((shown - due) / 0.12);
        const light = day === chosen ? 70 : (grain - 0.5) * 26;
        const [to, source] = [cell * 4, day * 4];
        image.data[to] = (shade[source] ?? 0) + light;
        image.data[to + 1] = (shade[source + 1] ?? 0) + light;
        image.data[to + 2] = (shade[source + 2] ?? 0) + light;
        image.data[to + 3] = alpha * (chosen >= 0 && day !== chosen ? 150 : 255);
      }
      pen.putImageData(image, 0, 0);
      context.imageSmoothingEnabled = false;
      context.drawImage(sheet, 0, 0, columns * size, rows * size);
      context.imageSmoothingEnabled = true;
      context.globalCompositeOperation = "destination-out";
      const { a: ratio } = context.getTransform();
      const snap = (value: number) => Math.round(value * ratio) / ratio;
      const gap = Math.max(1 / ratio, snap(size * 0.14));
      for (let column = 0; column <= columns; column += 1) {
        context.fillRect(snap(column * size), 0, gap, height);
      }
      for (let row = 0; row <= rows; row += 1) {
        context.fillRect(0, snap(row * size), width, gap);
      }
      context.globalCompositeOperation = "source-over";
      return shown !== goal;
    },
  };
}
