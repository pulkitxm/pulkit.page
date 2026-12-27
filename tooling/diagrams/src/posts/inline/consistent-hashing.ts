import { point } from "../../lib/patterns.ts";
import { type Sketch, short } from "../../lib/sketch.ts";
import type { Level } from "../../lib/theme.ts";

interface Slots {
  nodes: Readonly<Record<number, string>>;
  tint?: (slot: number) => Level;
}

function slots(s: Sketch, y: number, { nodes, tint = () => 0 }: Slots): void {
  for (let slot = 0; slot < 16; slot += 1) {
    const level = nodes[slot] ? 5 : tint(slot);
    s.tile(slot * 42, y, 39, level, `${slot}`);
  }
  for (const [slot, name] of Object.entries(nodes)) {
    point(s, Number(slot) * 42 + 19.5, y + 39, name);
  }
}

const start = { 3: "node 0", 8: "node 2", 12: "node 1" };

export const hashingInline = short({
  "slots-start"(s) {
    slots(s, 0, { nodes: start });
  },
  "slots-scale-up"(s) {
    s.title(0, 0, "Before", "start");
    slots(s, 30, { nodes: start });
    s.title(0, 176, "After", "start");
    slots(s, 206, {
      nodes: { ...start, 1: "node 3" },
      tint: (slot) => (slot === 0 || slot > 12 ? 2 : 0),
    });
    s.note(340, 340, "Only the blue slots move to node 3");
  },
  "slots-scale-down"(s) {
    s.title(0, 0, "Before", "start");
    slots(s, 30, { nodes: { ...start, 1: "node 3" } });
    s.title(0, 176, "After", "start");
    slots(s, 206, {
      nodes: { 1: "node 3", 8: "node 2", 12: "node 1" },
      tint: (slot) => (slot === 2 || slot === 3 ? 2 : 0),
    });
    s.note(340, 340, "Only the blue slots move, to node 2");
  },
  "slots-uneven"(s) {
    slots(s, 0, {
      nodes: { 3: "node 0", 5: "node 1", 15: "node 2" },
      tint: (slot) => {
        if (slot < 4) {
          return 3;
        }
        return slot < 6 ? 4 : 1;
      },
    });
    s.note(340, 134, "Each node owns the slots up to it, so node 2 owns the most");
  },
});
