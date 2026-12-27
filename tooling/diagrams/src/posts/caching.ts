import type { Drawings } from "../lib/sketch.ts";
import { type Level, theme } from "../lib/theme.ts";

export const caching: Drawings = {
  "cache-db"(s) {
    const client = s.pill(0, 34, 112, "Client");
    const server = s.box(176, 22, 112, 80, "Server");
    const cache = s.box(352, 22, 112, 80, "Cache", { level: 4 });
    const database = s.store(528, 0, 152, "Database", [
      [1, 1, 1, 1],
      [1, 4, 1, 1],
    ]);
    s.wire(client.port("right"), server.port("left"), { both: true, hot: true });
    s.wire(server.port("right"), cache.port("left"), { both: true, hot: true });
    s.wire(cache.port("right"), { ...database.port("left"), y: 62 });
    s.note(cache.cx, 156, "fast copy");
    s.note(database.cx, 156, "slow source");
  },

  "request-flow"(s) {
    const user = s.pill(0, 118, 120, "User");
    const api = s.box(200, 94, 140, 104, "API");
    const cache = s.box(520, 0, 160, 88, "Cache", { level: 4 });
    const database = s.store(520, 196, 160, "Database", [[1, 4, 1, 1, 1]]);
    s.wire(user.port("right"), api.port("left"), { both: true, hot: true });
    s.wire(api.port("top"), cache.port("left"), { label: "1. check", hot: true });
    s.wire(api.port("bottom"), database.port("left"), {
      label: "2. only on a miss",
      side: "bottom",
    });
    s.wire(database.port("top"), cache.port("bottom"), {
      label: "3. store",
      side: "left",
      run: true,
    });
  },

  redis(s) {
    s.title(0, 0, "Redis", "start");
    const rows: { name: string; levels: Level[]; labels?: string[] }[] = [
      { name: "String", levels: [4] },
      { name: "List", levels: [5, 4, 3, 2, 1] },
      { name: "Set", levels: [3, 0, 3, 0, 3] },
      { name: "Sorted set", levels: [1, 2, 3, 4, 5], labels: ["1", "2", "3", "4", "5"] },
      { name: "Hash", levels: [1, 4, 1, 4, 1, 4] },
    ];
    for (const [index, row] of rows.entries()) {
      const y = 44 + index * 64;
      s.text(0, y + 24, row.name, { anchor: "start" });
      s.tiles(170, y, 48, [row.levels], [row.labels ?? []]);
    }
    s.note(500, 68, "one value", "start");
    s.note(500, 132, "in order", "start");
    s.note(500, 196, "no repeats", "start");
    s.note(500, 260, "ranked by score", "start");
    s.note(500, 324, "field and value", "start");
  },

  memcached(s) {
    s.title(340, 0, "Memcached");
    for (const [index, name] of ["user:1", "user:2", "user:3"].entries()) {
      const y = 44 + index * 84;
      const key = s.box(80, y, 170, 68, name, { font: "mono", size: 20 });
      const value = s.box(430, y, 170, 68, "value", { level: (4 - index) as Level });
      s.wire(key.port("right"), value.port("left"), { hot: true });
    }
    s.note(340, 316, "One key, one value, nothing else");
  },

  "populating-cache"(s) {
    s.title(150, 0, "Lazy");
    s.title(530, 0, "Eager");
    const read = s.box(0, 40, 110, 72, "Read");
    const miss = s.box(170, 40, 130, 72, "Miss");
    const filled = s.box(170, 188, 130, 72, "Cache", { level: 4 });
    s.wire(read.port("right"), miss.port("left"));
    s.wire(miss.port("bottom"), filled.port("top"), { label: "fill", run: true, hot: true });
    const write = s.box(380, 40, 110, 72, "Write");
    const database = s.box(550, 40, 130, 72, "Database");
    const ready = s.box(550, 188, 130, 72, "Cache", { level: 4 });
    s.wire(write.port("right"), database.port("left"));
    s.wire(write.port("bottom"), ready.port("left"), { run: true, hot: true });
    s.note(150, 300, "Filled after someone asks");
    s.note(530, 300, "Filled before anyone asks");
  },

  "lazy-update"(s) {
    s.sequence(
      ["API", "Cache", "Database"],
      [
        { from: 0, to: 1, text: "get blog:42" },
        { from: 1, to: 0, text: "miss" },
        { from: 0, to: 2, text: "query" },
        { from: 2, to: 0, text: "row" },
        { from: 0, to: 1, text: "save with TTL", hot: true, run: true },
      ],
      54,
    );
  },

  "eager-update"(s) {
    const editor = s.pill(0, 108, 150, "New score");
    const api = s.box(230, 96, 110, 80, "API");
    const database = s.store(420, 0, 130, "MySQL", [[1, 1, 1, 4]]);
    const cache = s.box(420, 176, 130, 88, "Redis", { level: 4 });
    const reader = s.pill(420, 336, 130, "Readers");
    s.wire(editor.port("right"), api.port("left"), { run: true, hot: true });
    s.fan(
      api,
      "right",
      [database, cache],
      [
        { run: true, hot: true },
        { run: true, hot: true },
      ],
    );
    s.wire(cache.port("bottom"), reader.port("top"), { label: "always fresh" });
    s.note(230, 220, "One request, two writes");
  },

  scaling(s) {
    const middle = 160;
    s.box(0, middle - 32, 48, 64, "", { level: 2 });
    s.box(80, middle - 72, 110, 144, "", { level: 4 });
    s.path(
      [
        { x: 54, y: middle },
        { x: 76, y: middle },
      ],
      theme.soft,
    );
    s.text(95, 280, "Bigger node");
    s.note(95, 308, "more memory");
    s.box(270, middle - 72, 140, 64, "Primary", { level: 4 });
    for (const x of [270, 344]) {
      const replica = s.box(x, middle + 32, 66, 40, "", { level: 2 });
      s.wire({ x: replica.cx, y: middle - 8, dx: 0, dy: 1 }, replica.port("top"), { run: true });
    }
    s.text(340, 280, "Replicas");
    s.note(340, 308, "more reads");
    for (const [index, name] of ["A to I", "J to R", "S to Z"].entries()) {
      s.box(490, middle - 72 + index * 50, 190, 44, name, {
        level: (index + 2) as Level,
        round: 10,
        size: 20,
      });
    }
    s.text(585, 280, "Shards");
    s.note(585, 308, "more writes");
  },

  "caching-at-different-levels"(s) {
    const layers: { name: string; level: Level; note: string }[] = [
      { name: "Browser", level: 5, note: "nearest" },
      { name: "CDN", level: 4, note: "" },
      { name: "API", level: 3, note: "" },
      { name: "Redis", level: 2, note: "" },
      { name: "Database", level: 1, note: "farthest" },
    ];
    for (const [index, layer] of layers.entries()) {
      const height = 220 - index * 36;
      const x = index * 138;
      s.box(x, 220 - height, 128, height, layer.name, { level: layer.level });
      if (layer.note) {
        s.note(x + 64, 246, layer.note);
      }
    }
    s.text(340, 306, "Every layer can hold an old copy");
  },

  "client-side-cache"(s) {
    s.group(0, 0, 380, 260, "Your device");
    const kept: { name: string; level: Level }[] = [
      { name: "Images", level: 4 },
      { name: "Scripts", level: 4 },
      { name: "Settings", level: 3 },
      { name: "Progress", level: 3 },
    ];
    for (const [index, item] of kept.entries()) {
      s.box(20 + (index % 2) * 174, 56 + Math.floor(index / 2) * 94, 166, 86, item.name, {
        level: item.level,
      });
    }
    const server = s.box(540, 85, 140, 90, "Server", { faded: true });
    s.wire({ x: 380, y: 130, dx: 1, dy: 0 }, server.port("left"), { broken: true });
    s.note(460, 176, "no request");
    s.note(340, 300, "Instant, but not shared with your other devices");
  },

  cdn(s) {
    const user = s.pill(0, 58, 140, "User, India");
    const edge = s.box(250, 34, 160, 104, "Mumbai", { note: "CDN edge", level: 4 });
    const origin = s.box(540, 42, 140, 88, "Sydney", { note: "origin" });
    s.wire(user.port("right"), edge.port("left"), { both: true, hot: true, label: "near" });
    s.wire(edge.port("right"), origin.port("left"), { run: true, label: "on a miss" });
    for (const [index, city] of ["London", "Virginia", "Tokyo"].entries()) {
      s.box(150 + index * 132, 196, 120, 60, city, { size: 20 });
    }
    s.note(340, 296, "Other edges serve the people near them");
  },

  "remote-cache"(s) {
    const cache = s.box(250, 60, 170, 112, "Redis", { note: "shared cache", level: 4 });
    const database = s.store(530, 58, 150, "Database", [
      [1, 1, 1, 1],
      [1, 1, 1, 1],
    ]);
    const servers = [0, 84, 168].map((y, index) => s.box(0, y, 130, 64, `API ${index + 1}`));
    s.fan(
      cache,
      "left",
      servers,
      servers.map(() => ({ both: true, hot: true })),
      true,
    );
    s.wire(cache.port("right"), { ...database.port("left"), y: 116 }, { label: "miss" });
    s.note(340, 280, "One server fills it, every server uses it");
  },
};
