import { point } from "../../lib/patterns.ts";
import { type Sketch, short } from "../../lib/sketch.ts";
import type { Level } from "../../lib/theme.ts";

interface Mark {
  at: number;
  label: string;
}

const pitch = 78;

function bits(s: Sketch, set: readonly number[], marks: readonly Mark[] = []): void {
  for (let index = 0; index < 8; index += 1) {
    const on = set.includes(index);
    s.note(index * pitch + 36, 0, `${index}`);
    s.box(index * pitch, 20, 72, 72, on ? "1" : "0", { level: on ? 4 : 0, round: 0, size: 30 });
  }
  for (const mark of marks) {
    point(s, mark.at * pitch + 36, 92, mark.label);
  }
}

function filled(s: Sketch, x: number, y: number, set: readonly number[]): void {
  s.tiles(x, y, 36, [Array.from({ length: 8 }, (_, at): Level => (set.includes(at) ? 4 : 0))]);
}

export const bloomFilters = short({
  empty(s) {
    bits(s, []);
    s.note(309, 122, "Eight bits, all 0");
  },
  "add-apple"(s) {
    bits(s, [2], [{ at: 2, label: "apple" }]);
  },
  "add-ball"(s) {
    bits(
      s,
      [2, 6],
      [
        { at: 2, label: "apple" },
        { at: 6, label: "ball" },
      ],
    );
  },
  "add-cat"(s) {
    bits(
      s,
      [2, 6],
      [
        { at: 2, label: "apple and cat" },
        { at: 6, label: "ball" },
      ],
    );
  },
  "check-dog"(s) {
    bits(s, [2, 6], [{ at: 5, label: "dog: definitely not here" }]);
  },
  "check-elephant"(s) {
    bits(s, [2, 6], [{ at: 6, label: "elephant: maybe here" }]);
  },
  "filling-up"(s) {
    const lines: { name: string; set: number[]; note: string }[] = [
      { name: "Empty", set: [], note: "no false positives" },
      { name: "Some keys", set: [1, 2, 4, 6], note: "some of them" },
      { name: "Many keys", set: [0, 1, 2, 3, 4, 5, 6, 7], note: "always says maybe" },
    ];
    for (const [index, line] of lines.entries()) {
      s.text(0, index * 60 + 18, line.name, { anchor: "start" });
      filled(s, 140, index * 60, line.set);
      s.note(476, index * 60 + 18, line.note, "start");
    }
  },
  "shared-bit"(s) {
    s.text(0, 18, "Before", { anchor: "start" });
    filled(s, 140, 0, [2, 6]);
    s.note(476, 18, "apple and cat: bit 2", "start");
    s.text(0, 98, "After", { anchor: "start" });
    filled(s, 140, 80, [6]);
    s.note(476, 98, "cat is lost too", "start");
    s.note(340, 160, "Removing apple clears the bit that cat needs");
  },
  feed(s) {
    const posts = s.box(0, 58, 170, 72, "Posts", { note: "candidates" });
    const filter = s.box(255, 58, 170, 72, "Filter", { note: "seen it?", level: 3 });
    const show = s.box(510, 0, 170, 72, "Show it", { level: 5 });
    const skip = s.box(510, 116, 170, 72, "Skip it", { faded: true });
    s.wire(posts.port("right"), filter.port("left"), { hot: true });
    s.wire(filter.port("top"), show.port("left"), { hot: true, label: "no", side: "top" });
    s.wire(filter.port("bottom"), skip.port("left"), { label: "maybe", side: "bottom" });
  },
});
