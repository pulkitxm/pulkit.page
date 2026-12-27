import type { Drawings } from "../lib/sketch.ts";
import { type Level, theme } from "../lib/theme.ts";

function grid(
  rows: number,
  columns: number,
  level: (row: number, column: number) => Level,
): Level[][] {
  const line = (row: number) => Array.from({ length: columns }, (_, column) => level(row, column));
  return Array.from({ length: rows }, (_, row) => line(row));
}

export const databaseScaling: Drawings = {
  "vertical-scaling"(s) {
    const parts = ["CPU", "RAM", "Disk"];
    s.group(0, 96, 220, 176);
    s.group(330, 0, 350, 272);
    for (const [index, part] of parts.entries()) {
      s.text(20, 134 + index * 50, part, { anchor: "start" });
      s.tiles(90, 118 + index * 50, 32, [[2, 2, 0]]);
      s.text(354, 58 + index * 78, part, { anchor: "start" });
      s.tiles(424, 32 + index * 78, 52, [[2, 2, 4, 4]]);
    }
    s.path(
      [
        { x: 228, y: 184 },
        { x: 322, y: 184 },
      ],
      theme.accent,
    );
    s.text(110, 304, "One server");
    s.text(505, 304, "The same server, bigger");
  },

  "horizontal-scaling"(s) {
    const cells = grid(2, 4, () => 2);
    const one = s.store(0, 30, 170, "Server", cells);
    s.path(
      [
        { x: 180, y: one.cy },
        { x: 256, y: one.cy },
      ],
      theme.accent,
    );
    for (const [index, x] of [270, 410, 550].entries()) {
      s.store(
        x,
        38,
        130,
        `Server ${index + 1}`,
        grid(2, 4, () => (index === 0 ? 2 : 4)),
      );
    }
    s.note(340, 216, "More servers of the same size");
  },

  "read-replicas"(s) {
    const app = s.box(240, 0, 200, 72, "App", { level: 3 });
    const data: Level[][] = [[2, 3, 4, 5]];
    const primary = s.store(0, 176, 170, "Primary", data);
    const replicas = [255, 510].map((x, index) =>
      s.store(x, 176, 170, `Replica ${index + 1}`, data),
    );
    s.wire(app.port("left"), primary.port("top"), { label: "writes", side: "top", hot: true });
    const [first, second] = replicas;
    if (first && second) {
      s.wire(app.port("bottom"), first.port("top"), { label: "reads" });
      s.wire(app.port("right"), second.port("top"), { label: "reads", side: "top" });
      const base = primary.y + primary.h + 6;
      for (const replica of replicas) {
        s.path(
          [
            { x: primary.cx, y: base },
            { x: primary.cx, y: base + 42 },
            { x: replica.cx, y: base + 42 },
            { x: replica.cx, y: base },
          ],
          theme.soft,
          { run: true },
        );
      }
      s.note(340, base + 66, "copies every write");
    }
  },

  sharding(s) {
    const table = s.store(0, 57, 170, "3M rows", [
      [1, 1, 1, 1],
      [3, 3, 3, 3],
      [5, 5, 5, 5],
    ]);
    const shards: { name: string; level: Level }[] = [
      { name: "A to I", level: 1 },
      { name: "J to R", level: 3 },
      { name: "S to Z", level: 5 },
    ];
    const boxes = shards.map(({ level, name }, index) => {
      s.tiles(490, index * 100 + 18, 44, [[level, level, level, level]]);
      return s.box(310, index * 100, 160, 80, `Shard ${index + 1}`, { note: name });
    });
    s.fan(
      table,
      "right",
      boxes,
      boxes.map(() => ({ run: true, hot: true })),
    );
    s.note(340, 316, "Each shard holds 1M rows and nothing else");
  },

  "sharding-vs-partioning"(s) {
    s.title(140, 0, "Partitioning");
    s.title(530, 0, "Sharding");
    s.group(0, 36, 280, 220, "One server");
    for (const [index, level] of ([1, 3, 5] as const).entries()) {
      s.box(20, 86 + index * 52, 240, 46, `Part ${index + 1}`, { level, round: 0, size: 20 });
      s.group(380 + index * 104, 36, 92, 220);
      s.box(390 + index * 104, 86, 72, 150, `${index + 1}`, { level, round: 0 });
    }
    s.note(530, 290, "Three servers, one part each");
    s.note(140, 290, "Split inside one machine");
  },

  "horizontal-partitioning"(s) {
    const parts: { name: string; size: string; level: Level }[] = [
      { name: "A to D", size: "30 GB", level: 5 },
      { name: "E to H", size: "10 GB", level: 1 },
      { name: "I to M", size: "30 GB", level: 4 },
      { name: "N to R", size: "20 GB", level: 3 },
      { name: "S to Z", size: "10 GB", level: 2 },
    ];
    s.note(158, 0, "every column");
    for (const [index, part] of parts.entries()) {
      const y = 24 + index * 64;
      s.tiles(0, y, 50, [Array.from({ length: 6 }, (): Level => part.level)]);
      s.text(360, y + 25, part.name, { anchor: "start" });
      s.text(680, y + 25, part.size, { anchor: "end" });
    }
  },

  "vertical-partitioning"(s) {
    s.tiles(
      0,
      36,
      46,
      grid(5, 3, () => 5),
    );
    s.tiles(
      220,
      36,
      46,
      grid(5, 9, () => 1),
    );
    s.title(73, 0, "Hot");
    s.title(445, 0, "Cold");
    s.text(73, 318, "20 GB");
    s.text(445, 318, "80 GB");
    s.note(73, 346, "name, email");
    s.note(445, 346, "address, bio, avatar");
  },
};
