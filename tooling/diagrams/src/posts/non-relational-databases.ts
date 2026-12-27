import type { Drawings } from "../lib/sketch.ts";
import type { Level } from "../lib/theme.ts";

export const nonRelationalDatabases: Drawings = {
  types(s) {
    s.group(0, 0, 212, 220);
    s.group(234, 0, 212, 220);
    s.group(468, 0, 212, 220);
    s.tiles(48, 34, 26, [
      [4, 4, 4, 0],
      [0, 3, 3, 3],
      [0, 3, 3, 0],
      [0, 0, 2, 2],
      [4, 4, 0, 0],
    ]);
    for (const [index, level] of ([4, 3, 2] as const).entries()) {
      const y = 36 + index * 54;
      const key = s.tile(262, y, 40, 1);
      const value = s.tile(338, y, 80, level, "", 40);
      s.wire(key.port("right"), value.port("left"));
    }
    const nodes: { x: number; y: number; level: Level }[] = [
      { x: 496, y: 40, level: 4 },
      { x: 612, y: 40, level: 3 },
      { x: 496, y: 144, level: 2 },
      { x: 612, y: 144, level: 3 },
    ];
    const [one, two, three, four] = nodes.map((node) => s.tile(node.x, node.y, 40, node.level));
    if (one && two && three && four) {
      s.wire(one.port("right"), two.port("left"));
      s.wire(one.port("bottom"), three.port("top"));
      s.wire(two.port("bottom"), four.port("top"));
      s.wire(three.port("right"), four.port("left"));
    }
    s.text(106, 252, "Document");
    s.text(340, 252, "Key-value");
    s.text(574, 252, "Graph");
    s.note(106, 280, "MongoDB");
    s.note(340, 280, "Redis");
    s.note(574, 280, "Neo4j");
  },

  "document-db"(s) {
    s.group(0, 0, 680, 312);
    s.text(24, 32, "Database", { anchor: "start" });
    const collection = s.box(24, 60, 632, 228, "");
    s.text(48, 90, "Collection", { anchor: "start", within: collection });
    const documents = [
      ["name", "RAM", "storage"],
      ["name", "size", "color"],
    ];
    for (const [index, fields] of documents.entries()) {
      for (const [row, field] of fields.entries()) {
        s.tile(48 + index * 296, 118 + row * 50, 288, (4 - row) as Level, field, 46);
      }
    }
    s.note(340, 344, "Each document has its own fields");
  },

  "key-value-db"(s) {
    const people = [
      { key: "user:emma", value: "Emma, 29" },
      { key: "user:alex", value: "Alex, 34" },
      { key: "user:olivia", value: "Olivia, 42" },
    ];
    for (const [index, { key, value }] of people.entries()) {
      const y = 36 + index * 84;
      const left = s.box(0, y, 240, 68, key, { font: "mono", size: 20 });
      const right = s.box(380, y, 300, 68, value, { level: (4 - index) as Level });
      s.wire(left.port("right"), right.port("left"), { hot: true });
    }
    s.title(120, 0, "Key");
    s.title(530, 0, "Value");
    s.note(340, 312, "GET, PUT and DEL by key. That is all.");
  },

  "graph-db"(s) {
    const emma = s.pill(0, 0, 130, "Emma", { level: 4 });
    const alex = s.pill(275, 0, 130, "Alex", { level: 4 });
    const olivia = s.pill(550, 0, 130, "Olivia", { level: 4 });
    const city = s.box(0, 236, 150, 64, "Los Angeles", { size: 20 });
    const shopping = s.box(275, 236, 130, 64, "Shopping", { size: 20 });
    const movies = s.box(580, 236, 100, 64, "Movies", { size: 20 });
    s.wire(emma.port("right"), alex.port("left"), { label: "friends", hot: true });
    s.wire(alex.port("right"), olivia.port("left"), { label: "friends", hot: true });
    s.wire(emma.port("bottom"), { ...city.port("top"), x: emma.cx }, { label: "lives in" });
    s.wire(alex.port("bottom"), shopping.port("top"), { label: "likes" });
    s.wire({ ...olivia.port("bottom"), x: movies.cx }, movies.port("top"), {
      label: "likes",
      side: "left",
    });
    s.wire({ x: 566, y: 62, dx: 0, dy: 1 }, shopping.port("right"), {
      label: "likes",
      side: "top",
    });
  },
};
