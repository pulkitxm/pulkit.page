import { steps, tree } from "../../lib/patterns.ts";
import { type Sketch, short } from "../../lib/sketch.ts";
import { type Level, theme } from "../../lib/theme.ts";

function regions(s: Sketch, left: readonly string[], right: string): void {
  s.group(0, 0, 280, 60 + left.length * 64, "Mumbai");
  s.group(400, 0, 280, 60 + left.length * 64, "Singapore");
  const boxes = left.map((label, index) =>
    s.box(20, 52 + index * 64, 240, 52, label, { size: 20, level: (left.length - index) as Level }),
  );
  const last = boxes.at(-1);
  if (last) {
    const copy = s.box(420, last.y, 240, 52, right, { size: 20, level: 4 });
    s.wire(last.port("right"), copy.port("left"), { hot: true, run: true });
  }
}

export const availabilityInline = short({
  "crashed-server"(s) {
    const balancer = s.box(0, 104, 170, 76, "Balancer", { level: 3 });
    const servers = [1, 2, 3, 4].map((server, index) =>
      s.box(
        440,
        index * 76,
        240,
        60,
        `Server ${server}`,
        server === 3 ? { faded: true, note: "crashed" } : {},
      ),
    );
    s.fan(
      balancer,
      "right",
      servers.filter((_, index) => index !== 2),
      servers.map(() => ({ hot: true })),
    );
  },
  "backup-copies"(s) {
    regions(s, ["Daily changes", "Weekly full"], "Weekly full");
  },
  "second-region"(s) {
    regions(s, ["Database", "Standby", "Backups"], "Weekly backup");
  },
  "standby-tables"(s) {
    s.title(125, 0, "Primary");
    s.title(555, 0, "Standby");
    for (const [index, name] of ["users", "orders", "payments"].entries()) {
      const level = (4 - index) as Level;
      const from = s.box(0, 34 + index * 68, 250, 52, name, { level });
      const to = s.box(430, 34 + index * 68, 250, 52, name, { level });
      s.wire(from.port("right"), to.port("left"), { hot: true, run: true });
    }
  },
  "split-brain"(s) {
    s.box(0, 0, 170, 202, "Monitor");
    s.box(440, 0, 240, 76, "Primary", { note: "still takes writes", level: 5 });
    s.box(440, 126, 240, 76, "Replica", { note: "now takes writes", level: 5 });
    const line = (y: number) => [
      { x: 178, y },
      { x: 432, y },
    ];
    s.path(line(38), theme.soft, { broken: true });
    s.path(line(164), theme.accent, { label: "promotes", hot: true });
  },
  witness(s) {
    const primary = s.box(240, 0, 200, 72, "Primary", { level: 4 });
    const monitor = s.box(0, 130, 200, 72, "Monitor");
    const witness = s.box(480, 130, 200, 72, "Witness");
    s.wire(monitor.port("top"), primary.port("left"), { both: true });
    s.wire(witness.port("top"), primary.port("right"), { both: true });
    s.wire(monitor.port("right"), witness.port("left"), {
      both: true,
      hot: true,
      label: "2 of 3 must agree",
    });
  },
  "all-together"(s) {
    s.group(0, 0, 680, 140, "Mumbai");
    s.group(0, 220, 680, 140, "Singapore");
    const primary = s.box(24, 50, 250, 68, "Primary", { level: 5 });
    const standby = s.box(406, 50, 250, 68, "Standby", { level: 4 });
    const replica = s.box(24, 270, 250, 68, "Replica", { level: 3 });
    const backup = s.box(406, 270, 250, 68, "Weekly backup", { level: 1 });
    s.wire(primary.port("right"), standby.port("left"), { hot: true, label: "sync" });
    s.wire(primary.port("bottom"), replica.port("top"), { hot: true, run: true, label: "async" });
    s.wire(standby.port("bottom"), backup.port("top"), { run: true, label: "once a week" });
  },
  "three-servers"(s) {
    tree(
      s,
      { label: "Balancer" },
      [1, 2, 3].map((server) => ({ label: `Server ${server}` })),
    );
  },
  "who-watches"(s) {
    s.title(110, 0, "Chain");
    const watchers = ["D", "C", "A", "B"].map((name, index) =>
      s.box(60, 32 + index * 72, 100, 48, name, { level: index === 0 ? 5 : 0 }),
    );
    for (const [index, watcher] of watchers.entries()) {
      const next = watchers[index + 1];
      if (next) {
        s.wire(watcher.port("bottom"), next.port("top"));
      }
    }
    s.note(110, 324, "Nobody watches D");
    s.title(480, 0, "Election");
    const leader = s.box(400, 32, 160, 64, "Leader", { level: 5 });
    const workers = [280, 520].map((x, index) =>
      s.box(x, 184, 160, 64, `Worker ${index + 1}`, { level: 3 }),
    );
    for (const [index, worker] of workers.entries()) {
      s.wire(leader.port("bottom", index === 0 ? 0.3 : 0.7), worker.port("top"), {
        both: true,
        hot: true,
      });
    }
    const [first, second] = workers;
    if (first && second) {
      s.wire(first.port("right"), second.port("left"), { both: true, hot: true });
    }
    s.note(480, 324, "If the leader dies, they elect one");
  },
  "server-dies"(s) {
    steps(s, [
      "Server 2 stops responding",
      "Its worker notices",
      "The worker starts server 4",
      "Server 4 joins the load balancer",
      "Recovered",
    ]);
  },
  "worker-dies"(s) {
    steps(s, [
      "Worker 1 stops responding",
      "The leader notices",
      "The leader starts worker 3",
      "Worker 3 takes over its servers",
      "Recovered",
    ]);
  },
  "leader-dies"(s) {
    steps(s, [
      "The leader stops responding",
      "The workers notice",
      "They run an election",
      "Worker 2 becomes the leader",
      "It takes over the leader's work",
      "Recovered",
    ]);
  },
});
