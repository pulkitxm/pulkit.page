import type { Drawings } from "../lib/sketch.ts";
import { type Level, theme } from "../lib/theme.ts";

export const circuitBreakers: Drawings = {
  "service-architecture"(s) {
    const gateway = s.box(0, 126, 130, 72, "Gateway");
    const ride = s.box(190, 126, 110, 72, "Ride", { level: 3 });
    s.wire(gateway.port("right"), ride.port("left"), { hot: true });
    const services = ["Driver", "Maps", "Surge", "Wallet"].map((name, index) =>
      s.box(370, index * 84, 120, 72, name),
    );
    s.fan(ride, "right", services, []);
    const database = s.box(560, 168, 120, 72, "Analytics", { size: 20 });
    const surge = services[2];
    if (surge) {
      s.wire(surge.port("right"), database.port("left"));
    }
  },

  "cascading-failure"(s) {
    const rows: { name: string; busy: number; note: string }[] = [
      { name: "Gateway", busy: 10, note: "users see errors" },
      { name: "Ride", busy: 10, note: "requests time out" },
      { name: "Surge", busy: 10, note: "connections pile up" },
      { name: "Analytics", busy: 10, note: "slows to 800 ms" },
    ];
    for (const [index, row] of rows.entries()) {
      const y = index * 72;
      const level = (4 - index === 0 ? 1 : index + 1) as Level;
      s.text(0, y + 16, row.name, { anchor: "start" });
      s.tiles(130, y, 32, [
        Array.from({ length: 10 }, (_, at): Level => (at < row.busy ? level : 0)),
      ]);
      s.note(496, y + 16, row.note, "start");
      if (index < rows.length - 1) {
        s.path(
          [
            { x: 304, y: y + 68 },
            { x: 304, y: y + 38 },
          ],
          theme.accent,
        );
      }
    }
    s.note(340, 288, "It starts at the bottom and fills every pool above it");
  },

  "three-states"(s) {
    const closed = s.box(0, 0, 200, 96, "Closed", { note: "calls go through", level: 4 });
    const open = s.box(480, 0, 200, 96, "Open", { note: "calls are stopped" });
    const half = s.box(240, 230, 200, 96, "Half-open", { note: "a few test calls", level: 2 });
    s.wire(closed.port("right"), open.port("left"), { label: "too many failures" });
    s.wire(open.port("bottom", 0.65), half.port("right", 0.7), {
      label: "after a timeout",
      side: "bottom",
    });
    s.wire(half.port("right", 0.25), open.port("bottom", 0.25), { label: "fails", side: "left" });
    s.wire(half.port("left"), closed.port("bottom"), { label: "works", side: "right", hot: true });
  },

  "with-without-comparison"(s) {
    s.title(150, 0, "Without");
    s.title(530, 0, "With");
    const waiting = s.box(0, 48, 104, 72, "Ride");
    const slow = s.box(196, 48, 104, 72, "Surge", { note: "slow", faded: true });
    s.wire(waiting.port("right"), slow.port("left"));
    s.box(0, 172, 300, 56, "Waiting", { level: 1 });
    s.title(150, 270, "30 s");
    s.note(150, 302, "then an error");
    const ride = s.box(380, 48, 104, 72, "Ride", { level: 3 });
    const skipped = s.box(576, 48, 104, 72, "Surge", { note: "slow", faded: true });
    s.wire(ride.port("right"), skipped.port("left"), { broken: true });
    const fallback = s.box(380, 172, 300, 56, "Fallback price", { level: 4 });
    s.wire(ride.port("bottom"), { ...fallback.port("top"), x: ride.cx }, { hot: true });
    s.title(530, 270, "200 ms");
    s.note(530, 302, "at the normal price");
  },

  implementation(s) {
    const ride = s.box(0, 88, 140, 88, "Ride", { level: 3 });
    const state = s.store(270, 0, 170, "Circuit state", [[4, 4, 0, 4, 4]]);
    const surge = s.box(540, 88, 140, 88, "Surge");
    const fallback = s.box(270, 220, 170, 72, "Fallback", { level: 4 });
    s.wire(ride.port("top"), state.port("left"), { label: "1. check", side: "top" });
    s.wire(ride.port("right"), surge.port("left"), {
      label: "2. closed: call it",
      side: "bottom",
      hot: true,
    });
    s.wire(ride.port("bottom"), fallback.port("left"), {
      label: "2. open: skip it",
      side: "bottom",
      run: true,
    });
  },

  "config-bottleneck"(s) {
    const database = s.store(500, 34, 180, "Circuit DB", [
      [5, 5, 5, 5, 5],
      [5, 5, 5, 5, 5],
      [5, 5, 5, 5, 5],
      [5, 5, 5, 5, 5],
    ]);
    const services = [0, 60, 120, 180, 240].map((y, index) =>
      s.box(0, y, 160, 52, `Service ${index + 1}`),
    );
    s.fan(
      database,
      "left",
      services,
      services.map(() => ({ run: true, hot: true })),
      true,
    );
    s.title(590, 262, "50,000");
    s.note(590, 292, "checks per second");
  },

  "pubsub-updates"(s) {
    const operator = s.pill(0, 101, 130, "You");
    const redis = s.box(240, 73, 150, 112, "Redis", { note: "Pub/Sub", level: 3 });
    s.wire(operator.port("right"), redis.port("left"), { label: "trip", hot: true });
    const servers = [0, 66, 132, 198].map((y, index) => {
      s.tile(636, y + 6, 44, 4);
      return s.box(490, y, 136, 56, `API ${index + 1}`);
    });
    s.fan(
      redis,
      "right",
      servers,
      servers.map(() => ({ run: true, hot: true })),
    );
    s.note(340, 296, "Every local copy changes at once");
  },
};
