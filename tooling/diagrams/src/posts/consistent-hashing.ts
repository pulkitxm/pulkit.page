import type { Drawings, Sketch } from "../lib/sketch.ts";
import type { Level } from "../lib/theme.ts";

const slots = 16;

function slotPlace(slot: number, pitch: number): { x: number; y: number } {
  const side = Math.floor(slot / 4);
  const along = slot % 4;
  const places = [
    { x: along, y: 0 },
    { x: 4, y: along },
    { x: 4 - along, y: 4 },
    { x: 0, y: 4 - along },
  ];
  const place = places[side] ?? { x: 0, y: 0 };
  return { x: place.x * pitch, y: place.y * pitch };
}

function ring(s: Sketch, x: number, y: number, size: number, level: (slot: number) => Level): void {
  const pitch = size + 4;
  for (let slot = 0; slot < slots; slot += 1) {
    const place = slotPlace(slot, pitch);
    s.tile(x + place.x, y + place.y, size, level(slot), String(slot));
  }
}

export const consistentHashing: Drawings = {
  "hash-based-routing"(s) {
    const user = s.pill(0, 100, 150, "user_123");
    const hash = s.box(230, 84, 190, 88, "hash % 3", { note: "gives 1", level: 3 });
    s.wire(user.port("right"), hash.port("left"), { hot: true });
    const servers = [0, 92, 184].map((y, index) =>
      s.box(530, y, 150, 72, `Server ${index}`, index === 1 ? { level: 4 } : {}),
    );
    s.fan(hash, "right", servers, [{}, { hot: true, run: true }, {}]);
    s.note(340, 292, "Same user, same server, every time");
  },

  "rehashing-problem"(s) {
    const before = [2, 0, 1, 2, 1, 0];
    const after = [0, 1, 1, 0, 0, 0];
    const rows = [
      { y: 40, name: "3 nodes", owners: before },
      { y: 156, name: "2 nodes", owners: after },
    ];
    for (const row of rows) {
      s.text(0, row.y + 40, row.name, { anchor: "start" });
    }
    for (const [index, owner] of before.entries()) {
      const next = after[index];
      const moved = owner !== next;
      const x = 124 + index * 94;
      s.note(x + 40, 16, `k${index + 1}`);
      const top = s.tile(x, 40, 80, 1, String(owner));
      const bottom = s.tile(x, 156, 80, moved ? 5 : 1, String(next));
      s.wire(top.port("bottom"), bottom.port("top"), { hot: moved });
    }
    s.title(340, 288, "4 of 6 keys move");
  },

  ring(s) {
    const nodes: Readonly<Record<number, string>> = { 3: "node 0", 8: "node 2", 12: "node 1" };
    ring(s, 175, 40, 62, (slot) => {
      if (nodes[slot]) {
        return 5;
      }
      if (slot === 0 || slot === 10) {
        return 3;
      }
      return slot === 1 || slot === 2 || slot === 11 ? 1 : 0;
    });
    s.text(404, 20, "node 0");
    s.text(536, 335, "node 2", { anchor: "start" });
    s.text(144, 335, "node 1", { anchor: "end" });
    s.text(206, 20, "k1");
    s.text(338, 386, "k2");
    s.note(338, 190, "A key belongs to the");
    s.note(338, 216, "next node clockwise");
  },

  "scale-up"(s) {
    const nodes = new Set([3, 8, 12]);
    const moved = new Set([13, 14, 15, 0]);
    s.title(150, 0, "Before");
    s.title(530, 0, "After");
    ring(s, 0, 36, 56, (slot) => (nodes.has(slot) ? 3 : 0));
    ring(s, 384, 36, 56, (slot) => {
      if (slot === 1) {
        return 5;
      }
      if (nodes.has(slot)) {
        return 3;
      }
      return moved.has(slot) ? 1 : 0;
    });
    s.text(148, 172, "3 nodes");
    s.text(532, 160, "New node");
    s.note(532, 188, "at slot 1");
    s.note(340, 370, "Only keys in slots 13 to 1 move, all from one node");
  },
};
