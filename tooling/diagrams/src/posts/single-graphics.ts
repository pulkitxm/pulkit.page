import type { Drawings } from "../lib/sketch.ts";
import type { Level } from "../lib/theme.ts";

export const transactions: Drawings = {
  "acid-properties"(s) {
    const properties: { letter: string; name: string; note: string; level: Level }[] = [
      { letter: "A", name: "Atomicity", note: "all or nothing", level: 5 },
      { letter: "C", name: "Consistency", note: "rules hold", level: 4 },
      { letter: "I", name: "Isolation", note: "no interference", level: 3 },
      { letter: "D", name: "Durability", note: "survives a crash", level: 2 },
    ];
    for (const [index, property] of properties.entries()) {
      const x = index * 174;
      s.box(x, 0, 158, 158, property.letter, {
        level: property.level,
        size: 84,
        font: "pixel",
        round: 0,
      });
      s.text(x + 79, 190, property.name);
      s.note(x + 79, 220, property.note);
    }
  },
};

export const mcpServer: Drawings = {
  "typical-session"(s) {
    s.sequence(
      ["Client", "Server"],
      [
        { from: 0, to: 1, text: "initialize" },
        { from: 1, to: 0, text: "serverInfo, capabilities" },
        { from: 0, to: 1, text: "notifications/initialized" },
        { from: 0, to: 1, text: "list tools, resources, prompts" },
        { from: 1, to: 0, text: "names, schemas" },
        { from: 0, to: 1, text: "tools/call", hot: true },
        { from: 1, to: 0, text: "content", hot: true },
      ],
      54,
    );
  },
};

export const serverSentEvents: Drawings = {
  "987f4d84-ef91-44d1-89e0-e35ad93742ec"(s) {
    s.sequence(
      ["Client", "Server"],
      [
        { from: 0, to: 1, text: "open one connection" },
        { from: 1, to: 0, text: "update", hot: true, run: true },
        { from: 1, to: 0, text: "update", hot: true, run: true },
        { from: 1, to: 0, text: "update", hot: true, run: true },
        { from: 0, to: 1, text: "close" },
      ],
      56,
    );
  },
};

export const gpuMotion: Drawings = {
  "rendering-pipeline"(s) {
    const steps = ["Style", "Layout", "Paint", "Composite"];
    const changes: { name: string; runs: boolean[] }[] = [
      { name: "width", runs: [true, true, true, true] },
      { name: "background", runs: [true, false, true, true] },
      { name: "transform", runs: [true, false, false, true] },
    ];
    for (const [index, step] of steps.entries()) {
      s.text(144 + index * 136 + 64, 0, step);
    }
    for (const [row, change] of changes.entries()) {
      const y = 28 + row * 88;
      s.text(0, y + 40, change.name, { anchor: "start" });
      for (const [column, runs] of change.runs.entries()) {
        s.tile(
          144 + column * 136,
          y,
          128,
          runs ? (([2, 3, 5] as const)[row] ?? 2) : 0,
          runs ? "runs" : "skipped",
          80,
        );
      }
    }
    s.note(340, 318, "Fewer steps, smoother motion");
  },

  "frame-budget"(s) {
    const frames = [
      { share: 0.5, label: "on time" },
      { share: 0.65, label: "on time" },
      { share: 1.7, label: "too long" },
      { share: 0, label: "dropped" },
      { share: 0.6, label: "on time" },
    ];
    for (const [index, { label }] of frames.entries()) {
      s.tile(index * 137, 24, 132, 0, "", 88);
      s.note(index * 137 + 66, 0, "16.67 ms");
      s.text(index * 137 + 66, 144, label);
    }
    for (const [index, { share }] of frames.entries()) {
      if (share > 0) {
        s.shape(index * 137, 24, 132 * share, 88, share > 1 ? 5 : 2);
      }
    }
    s.note(340, 200, "One slow frame costs the next one too");
  },
};
