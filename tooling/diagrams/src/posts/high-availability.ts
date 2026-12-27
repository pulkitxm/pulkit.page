import type { Drawings } from "../lib/sketch.ts";
import { type Level, theme } from "../lib/theme.ts";

export const highAvailability: Drawings = {
  "stateless-vs-stateful"(s) {
    s.title(150, 0, "Stateless");
    s.title(530, 0, "Stateful");
    s.box(0, 60, 92, 92, "API", { level: 3 });
    s.box(104, 60, 92, 92, "API", { faded: true });
    s.cross({ x: 150, y: 176 });
    s.box(208, 60, 92, 92, "API", { level: 3 });
    const spare = s.box(104, 224, 92, 72, "New", { level: 5 });
    s.path(
      [
        { x: 150, y: spare.y - 4 },
        { x: 150, y: 194 },
      ],
      theme.accent,
    );
    s.store(440, 56, 180, "Database", [
      [3, 3, 3, 3],
      [3, 3, 3, 3],
      [3, 3, 3, 3],
    ]);
    s.note(530, 262, "The only copy");
    s.note(150, 332, "Lose one, start another");
    s.note(530, 332, "Lose it, and the data is gone");
  },

  "redundancy-levels"(s) {
    const grid = (level: (row: number, column: number) => Level): Level[][] =>
      [0, 1, 2, 3, 4].map((row) => [0, 1, 2, 3, 4].map((column) => level(row, column)));
    const kinds = [
      { name: "Row", note: "one record", level: (row: number): Level => (row === 1 ? 4 : 0) },
      {
        name: "Table",
        note: "one table",
        level: (_: number, column: number): Level => (column < 2 ? 4 : 0),
      },
      { name: "Database", note: "everything", level: (): Level => 4 },
    ];
    for (const [index, kind] of kinds.entries()) {
      const x = index * 246;
      s.tiles(x, 0, 34, grid(kind.level));
      const copy = s.tiles(x + 44, 226, 17, grid(kind.level));
      s.path(
        [
          { x: x + 92, y: 188 },
          { x: x + 92, y: copy.y - 6 },
        ],
        theme.accent,
        { run: true },
      );
      s.text(x + 92, 348, kind.name);
      s.note(x + 92, 376, kind.note);
    }
  },

  "backup-strategy"(s) {
    for (const [index, day] of ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].entries()) {
      s.tile(index * 80, 104, 64, 2);
      s.text(index * 80 + 32, 192, day);
    }
    const full = s.tile(488, 0, 168, 4);
    s.text(full.cx, 192, "Sun");
    s.note(236, 224, "daily, only what changed");
    s.note(full.cx, 224, "weekly, everything");
    const remote = s.box(464, 300, 216, 64, "Singapore", { level: 4 });
    s.wire({ x: full.cx, y: 236, dx: 0, dy: 1 }, remote.port("top"), { run: true, hot: true });
    s.note(440, 332, "one copy in another region", "end");
  },

  "continuous-redundancy"(s) {
    const app = s.box(0, 42, 120, 80, "App");
    const levels: Level[][] = [
      [2, 2, 3, 3],
      [3, 4, 4, 5],
    ];
    const primary = s.store(220, 0, 170, "Primary", levels);
    const standby = s.store(510, 0, 170, "Standby", levels);
    s.wire(app.port("right"), { ...primary.port("left"), y: 82 }, { hot: true });
    s.wire(
      { ...primary.port("right"), y: 82 },
      { ...standby.port("left"), y: 82 },
      { label: "stream", run: true, hot: true },
    );
    s.note(305, 180, "serves traffic");
    s.note(595, 180, "always current");
  },

  "disaster-recovery"(s) {
    s.group(0, 0, 270, 316, "Mumbai");
    s.group(410, 0, 270, 316, "Singapore");
    const primary = s.box(24, 56, 222, 72, "Primary", { level: 4 });
    s.box(24, 140, 222, 72, "Standby", { level: 2 });
    s.box(24, 224, 222, 72, "App servers");
    const replica = s.box(434, 56, 222, 72, "Replica", { level: 3 });
    s.box(434, 140, 222, 72, "Backups", { level: 1 });
    s.box(434, 224, 222, 72, "App servers", { note: "off until needed" });
    s.wire(primary.port("right"), replica.port("left"), { run: true, hot: true });
    s.note(340, 118, "async");
  },

  "automatic-failover"(s) {
    const steps = ["Detect", "Fence", "Promote", "Redirect"];
    const rows: { name: string; levels: Level[] }[] = [
      { name: "Primary", levels: [1, 0, 0, 0] },
      { name: "Replica", levels: [2, 2, 5, 5] },
      { name: "Traffic", levels: [1, 0, 0, 5] },
    ];
    const words = [
      ["fails", "locked", "off", "off"],
      ["copy", "copy", "primary", "primary"],
      ["errors", "paused", "paused", "replica"],
    ];
    for (const [index, step] of steps.entries()) {
      s.text(116 + index * 142 + 67, 0, step);
    }
    for (const [row, { name, levels }] of rows.entries()) {
      const y = 28 + row * 84;
      s.text(0, y + 38, name, { anchor: "start" });
      for (const [column, level] of levels.entries()) {
        s.tile(116 + column * 142, y, 134, level, words[row]?.[column], 76);
      }
    }
    s.note(340, 308, "Nobody has to wake up at 3 AM");
  },

  "orchestrator-problem"(s) {
    const balancer = s.box(0, 188, 150, 80, "Balancer");
    const orchestrator = s.box(240, 0, 440, 72, "Orchestrator", { level: 4 });
    const servers = s.group(240, 176, 440, 104);
    s.wire(balancer.port("right"), servers.port("left"), { hot: true });
    for (const [index, x] of [256, 400, 544].entries()) {
      const down = index === 1;
      const server = s.box(x, 192, 120, 72, `Server ${index + 1}`, down ? { hollow: true } : {});
      s.wire(
        { ...orchestrator.port("bottom"), x: server.cx },
        server.port("top"),
        down ? { broken: true } : { run: true },
      );
    }
    const spare = s.box(400, 312, 120, 72, "Server 4", { level: 5 });
    s.note(380, spare.cy, "starts a replacement", "end");
  },

  "recursion-problem"(s) {
    const levels: Level[] = [5, 4, 3, 2, 1];
    const steps = levels.map((level, index) =>
      s.box(index * 100, 312 - index * 78, 200, 48, index === 0 ? "Servers" : "Orchestrator", {
        level,
      }),
    );
    for (const [index, step] of steps.entries()) {
      const below = steps[index - 1];
      if (below) {
        s.wire(
          { ...step.port("bottom"), x: step.x + 50 },
          { ...below.port("top"), x: step.x + 50 },
        );
      }
    }
    s.title(640, 24, "?");
    s.note(0, 24, "Who watches the last one?", "start");
  },

  "leader-follower-setup"(s) {
    const leader = s.box(250, 0, 180, 72, "Leader", { level: 5 });
    const workers = [90, 410].map((x, index) =>
      s.box(x, 136, 180, 72, `Worker ${index + 1}`, { level: 3 }),
    );
    s.fan(leader, "bottom", workers, [
      { run: true, hot: true },
      { run: true, hot: true },
    ]);
    const servers = [0, 180, 360, 540].map((x, index) =>
      s.box(x, 272, 140, 72, `Server ${index + 1}`, { size: 20 }),
    );
    for (const [index, worker] of workers.entries()) {
      s.fan(worker, "bottom", servers.slice(index * 2, index * 2 + 2), [
        { run: true },
        { run: true },
      ]);
    }
    s.note(340, 384, "Each layer watches the one below");
  },

  "failure-scenarios"(s) {
    const rows = [
      { dies: "Server", sees: "Worker", fix: "New server" },
      { dies: "Worker", sees: "Leader", fix: "New worker" },
      { dies: "Leader", sees: "Workers", fix: "New leader" },
    ];
    for (const [index, title] of ["Dies", "Notices", "Result"].entries()) {
      s.title([80, 320, 580][index] ?? 0, 0, title);
    }
    for (const [index, row] of rows.entries()) {
      const y = 40 + index * 92;
      const dies = s.box(0, y, 160, 72, row.dies, { faded: true });
      const sees = s.box(240, y, 160, 72, row.sees, { level: 2 });
      const fix = s.box(480, y, 200, 72, row.fix, { level: 5 });
      s.wire(sees.port("left"), dies.port("right"), { run: true });
      s.wire(sees.port("right"), fix.port("left"), { hot: true });
    }
    s.note(340, 340, "The workers elect the new leader themselves");
  },
};
