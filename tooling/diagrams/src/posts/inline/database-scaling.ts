import { pairs, tree } from "../../lib/patterns.ts";
import { type Sketch, short } from "../../lib/sketch.ts";
import { type Level, theme } from "../../lib/theme.ts";

const parts = {
  A: { tens: 3, level: 5 },
  B: { tens: 1, level: 1 },
  C: { tens: 3, level: 4 },
  D: { tens: 2, level: 3 },
  E: { tens: 1, level: 2 },
} as const;

type Part = keyof typeof parts;

function blocks(s: Sketch, x: number, y: number, unit: number, names: readonly Part[]): void {
  let left = x;
  for (const name of names) {
    const { tens, level } = parts[name];
    s.box(left, y, tens * unit - 4, 52, name, { level, round: 0 });
    left += tens * unit;
  }
}

function shards(s: Sketch, groups: readonly (readonly Part[])[]): void {
  for (const [index, names] of groups.entries()) {
    const y = index * 64;
    const total = names.reduce((sum, name) => sum + parts[name].tens * 10, 0);
    s.text(0, y + 26, `Shard ${index + 1}`, { anchor: "start" });
    blocks(s, 130, y, 72, names);
    s.text(680, y + 26, `${total} GB`, { anchor: "end" });
  }
}

const actors = ["Client", "API", "Master", "Replica"];

export const scalingInline = short({
  "sync-replication"(s) {
    s.sequence(actors, [
      { from: 0, to: 1, text: "write" },
      { from: 1, to: 2, text: "write" },
      { from: 2, to: 3, text: "copy", run: true },
      { from: 3, to: 2, text: "confirm", run: true, hot: true },
      { from: 2, to: 0, text: "done last", hot: true },
    ]);
  },
  "async-replication"(s) {
    s.sequence(actors, [
      { from: 0, to: 1, text: "write" },
      { from: 1, to: 2, text: "write" },
      { from: 2, to: 0, text: "done, at once", hot: true },
      { from: 2, to: 3, text: "copy later", run: true },
    ]);
  },
  "cap-theorem"(s) {
    const top = s.box(220, 0, 240, 72, "Consistency", { level: 5 });
    const left = s.box(0, 180, 240, 72, "Availability", { level: 3 });
    const right = s.box(400, 180, 280, 72, "Partition tolerance", { level: 1 });
    s.wire(left.port("top"), top.port("left"), { both: true });
    s.wire(right.port("top"), top.port("right"), { both: true });
    s.wire(left.port("right"), right.port("left"), { both: true });
    s.title(340, 126, "Pick two");
  },
  "route-to-shard"(s) {
    tree(s, { label: "API" }, [
      { label: "Shard 1", note: "A to I", level: 4 },
      { label: "Shard 2", note: "J to R", level: 4 },
      { label: "Shard 3", note: "S to Z", level: 4 },
    ]);
  },
  "one-server-load"(s) {
    const bar = (length: number, level: Level) => Array.from({ length }, (): Level => level);
    s.text(0, 14, "Needed", { anchor: "start" });
    s.note(0, 42, "1,500 a second", "start");
    s.tiles(170, 0, 31, [[...bar(10, 3), ...bar(5, 5)]]);
    s.text(0, 94, "Limit", { anchor: "start" });
    s.note(0, 122, "1,000 a second", "start");
    s.tiles(170, 80, 31, [bar(10, 1)]);
    s.note(340, 176, "One database cannot take the white part");
  },
  "two-shard-load"(s) {
    const api = s.box(0, 58, 160, 72, "API");
    const targets = [1, 2].map((shard, index) =>
      s.box(380, index * 112, 300, 76, `Shard ${shard}`, {
        note: "half the data, 750 a second",
        level: 4,
      }),
    );
    s.fan(
      api,
      "right",
      targets,
      targets.map(() => ({ hot: true })),
    );
  },
  "five-parts"(s) {
    s.title(0, 0, "100 GB in five parts", "start");
    blocks(s, 0, 32, 68, ["A", "B", "C", "D", "E"]);
    for (const [center, label] of [
      [100, "30 GB"],
      [236, "10"],
      [372, "30 GB"],
      [542, "20 GB"],
      [644, "10"],
    ] as const) {
      s.note(center, 106, label);
    }
  },
  "five-shards"(s) {
    shards(s, [["A"], ["B"], ["C"], ["D"], ["E"]]);
  },
  "two-shards"(s) {
    shards(s, [
      ["A", "C"],
      ["B", "D", "E"],
    ]);
  },
  "three-shards"(s) {
    shards(s, [["A", "B"], ["C"], ["D", "E"]]);
  },
  "query-load"(s) {
    const lines: { name: Part; width: number; rate: string; note: string }[] = [
      { name: "A", width: 300, rate: "1,000", note: "its own shard" },
      { name: "B", width: 30, rate: "100", note: "can share" },
      { name: "E", width: 15, rate: "50", note: "can share" },
    ];
    for (const [index, line] of lines.entries()) {
      const y = index * 64;
      s.text(0, y + 22, `Part ${line.name}`, { anchor: "start" });
      s.shape(100, y, line.width, 44, index === 0 ? 5 : 3);
      s.text(114 + line.width, y + 22, line.rate, { anchor: "start" });
      s.note(680, y + 22, line.note, "end");
    }
    s.note(340, 202, "Queries per second");
  },
  "by-range"(s) {
    pairs(
      s,
      ["1 to 1M", "1M to 2M", "2M to 3M"].map(
        (range, index) => [{ label: `IDs ${range}` }, { label: `Shard ${index + 1}` }] as const,
      ),
    );
  },
  "by-region"(s) {
    pairs(
      s,
      ["US", "EU", "Asia"].map(
        (region) => [{ label: `${region} users` }, { label: `${region} shard` }] as const,
      ),
    );
  },
  "by-tenant"(s) {
    pairs(
      s,
      ["A", "B", "C"].map(
        (company, index) =>
          [{ label: `Company ${company}` }, { label: `Shard ${index + 1}` }] as const,
      ),
    );
  },
  "one-database"(s) {
    s.group(190, 0, 300, 160, "Database");
    s.box(210, 52, 260, 88, "All data", { level: 4 });
  },
  "partitioned-database"(s) {
    s.group(190, 0, 300, 234, "Database");
    for (const [index, year] of ["2024", "2023", "2022"].entries()) {
      s.box(210, 52 + index * 56, 260, 50, year, { level: (4 - index) as Level, round: 0 });
    }
  },
  "sharded-database"(s) {
    for (const [index, letters] of ["A to I", "J to R", "S to Z"].entries()) {
      s.group(index * 236, 0, 208, 130, `Shard ${index + 1}`);
      s.box(index * 236 + 18, 52, 172, 60, letters, { level: 4 });
    }
  },
  "sharded-and-partitioned"(s) {
    for (const [index, letters] of ["A to M", "N to Z"].entries()) {
      const x = index * 360;
      const shard = s.group(x, 0, 320, 176, `Shard ${index + 1}, ${letters}`);
      s.box(x + 20, 52, 280, 50, "2024", { level: 4, round: 0 });
      s.box(x + 20, 108, 280, 50, "2023", { level: 3, round: 0 });
      for (const [copy, offset] of [0, 170].entries()) {
        const replica = s.box(x + offset, 244, 150, 60, `Replica ${copy + 1}`);
        s.path(
          [
            { x: replica.cx, y: shard.h + 6 },
            { x: replica.cx, y: 238 },
          ],
          theme.soft,
          { run: true },
        );
      }
    }
  },
});
