import type { Box } from "../lib/geometry.ts";
import type { Drawings } from "../lib/sketch.ts";
import type { Level } from "../lib/theme.ts";

export const bigDataTools: Drawings = {
  "distributed-computing"(s) {
    const file = s.store(0, 68, 130, "1 TB file", [
      [1, 1, 2, 2],
      [3, 3, 4, 4],
    ]);
    const merge = s.box(490, 90, 190, 104, "Coordinator", { note: "adds them up", level: 3 });
    const parts: Box[] = [];
    const servers: Box[] = [];
    for (const [index, level] of ([1, 2, 3, 4] as const).entries()) {
      const y = index * 74;
      parts.push(s.tile(222, y + 10, 40, level));
      servers.push(s.box(274, y, 140, 60, "Server"));
    }
    s.fan(
      file,
      "right",
      parts,
      parts.map(() => ({ run: true })),
    );
    s.fan(
      merge,
      "left",
      servers,
      servers.map(() => ({ hot: true })),
      true,
    );
    s.note(340, 318, "Each server counts the words in its own part");
  },

  "coordinator-pattern"(s) {
    const user = s.pill(0, 98, 110, "You");
    const coordinator = s.box(240, 70, 170, 112, "Coordinator", { level: 3 });
    s.wire(
      user.port("right", 0.25),
      { ...coordinator.port("left"), y: 112 },
      { label: "job", hot: true },
    );
    s.wire({ ...coordinator.port("left"), y: 140 }, user.port("right", 0.75), {
      label: "result",
      side: "bottom",
    });
    const workers = [0, 90, 180].map((y, index) => s.box(540, y, 140, 72, `Worker ${index + 1}`));
    s.fan(
      coordinator,
      "right",
      workers,
      workers.map(() => ({ both: true })),
    );
    s.note(340, 292, "Splits the work, watches it, merges the parts");
  },

  "tools-value"(s) {
    s.title(110, 0, "You write");
    s.title(480, 0, "The tool handles");
    s.box(0, 40, 220, 232, "Business logic", { level: 4 });
    const chores = ["Splitting", "Failures", "Retries", "Scaling", "Logging", "Cleanup"];
    for (const [index, chore] of chores.entries()) {
      s.box(280 + (index % 2) * 204, 40 + Math.floor(index / 2) * 80, 196, 72, chore);
    }
  },

  "spark-architecture"(s) {
    s.title(340, 0, "Apache Spark");
    const master = s.box(250, 40, 180, 72, "Master", { level: 3 });
    const loads: { levels: Level[]; name: string; faded?: boolean }[] = [
      { name: "Worker 1", levels: [2, 2, 2, 4] },
      { name: "Worker 2", levels: [0, 0, 0, 0], faded: true },
      { name: "Worker 3", levels: [2, 2, 2, 0] },
    ];
    const workers: Box[] = [];
    for (const [index, load] of loads.entries()) {
      const x = index * 245;
      workers.push(s.box(x, 196, 190, 64, load.name, load.faded ? { faded: true } : {}));
      s.tiles(x + 7, 272, 40, [load.levels]);
    }
    s.fan(master, "bottom", workers, [{ hot: true }, { broken: true }, { hot: true }]);
    s.note(340, 346, "Worker 2 dies, so its part moves to worker 1");
  },
};
