import type { Drawings } from "../lib/sketch.ts";
import { type Level, theme } from "../lib/theme.ts";

export const rateLimiting: Drawings = {
  "rate-limiter-overview"(s) {
    const client = s.pill(0, 28, 120, "Client");
    const limiter = s.box(220, 0, 170, 112, "Limiter", { note: "under the limit?", level: 4 });
    const api = s.box(530, 12, 150, 88, "API");
    s.wire(client.port("right"), limiter.port("left"));
    s.wire(limiter.port("right"), api.port("left"), { label: "yes", hot: true });
    const rejected = s.box(220, 216, 170, 80, "429", { note: "too many", faded: true });
    s.wire(limiter.port("bottom"), rejected.port("top"), { label: "no" });
  },

  "placement-proxy"(s) {
    const client = s.pill(0, 72, 120, "Client");
    s.group(200, 0, 230, 200, "Gateway");
    const limiter = s.box(224, 56, 182, 88, "Limiter", { level: 4 });
    const service = s.box(540, 56, 140, 88, "Service");
    s.wire(client.port("right"), { ...limiter.port("left") });
    s.wire(limiter.port("right"), service.port("left"), { hot: true });
    s.path(
      [
        { x: 315, y: 150 },
        { x: 315, y: 236 },
        { x: 60, y: 236 },
        { x: 60, y: 134 },
      ],
      theme.soft,
      { label: "429", side: "top" },
    );
    s.note(340, 276, "Rejected requests never reach the service");
  },

  "placement-middleware"(s) {
    const client = s.pill(0, 72, 110, "Client");
    s.group(190, 0, 490, 200, "Service");
    const limiter = s.box(214, 56, 190, 88, "Middleware", { note: "limiter", level: 4 });
    const handler = s.box(490, 56, 166, 88, "Handler");
    s.wire(client.port("right"), limiter.port("left"));
    s.wire(limiter.port("right"), handler.port("left"), { hot: true });
    s.path(
      [
        { x: 309, y: 150 },
        { x: 309, y: 236 },
        { x: 55, y: 236 },
        { x: 55, y: 134 },
      ],
      theme.soft,
      { label: "429", side: "top" },
    );
    s.note(340, 276, "The service itself says no, before the handler runs");
  },

  "fixed-window-edge"(s) {
    const first: Level[] = [0, 0, 0, 4, 4, 4, 4, 4];
    const second: Level[] = [4, 4, 4, 4, 4, 0, 0, 0];
    s.tiles(0, 48, 38, [first]);
    s.tiles(352, 48, 38, [second]);
    s.text(163, 20, "Window 1");
    s.text(515, 20, "Window 2");
    s.note(0, 112, "2:00", "start");
    s.note(340, 112, "2:01");
    s.note(678, 112, "2:02", "end");
    s.title(340, 176, "10 requests in seconds");
    s.note(340, 212, "The limit was 5 per minute");
  },

  "service-vs-library"(s) {
    s.title(180, 0, "Service");
    s.title(590, 0, "Library");
    const chain = ["Your service", "Balancer", "Limiter API", "Redis"].map((name, index) =>
      s.box(80, 40 + index * 96, 200, 52, name, index === 3 ? { level: 3 } : {}),
    );
    for (const [index, step] of chain.entries()) {
      const next = chain[index + 1];
      if (next) {
        s.wire(step.port("bottom"), next.port("top"), { both: true });
      }
    }
    const app = s.box(490, 40, 190, 140, "Your service", { note: "has the library", level: 5 });
    const redis = s.box(490, 328, 190, 52, "Redis", { level: 3 });
    s.wire(app.port("bottom"), redis.port("top"), { both: true, hot: true });
    s.note(180, 412, "4 or more hops");
    s.note(585, 412, "1 hop");
  },

  "scaling-sharding"(s) {
    const service = s.box(0, 88, 160, 104, "Service", { note: "has the library", size: 22 });
    const hash = s.box(250, 96, 150, 88, "hash % 3", { note: "user ID", level: 3 });
    s.wire(service.port("right"), hash.port("left"), { hot: true });
    const shards = [0, 1, 2].map((index) =>
      s.box(520, index * 104, 160, 72, `Shard ${index}`, index === 1 ? { level: 5 } : {}),
    );
    s.fan(hash, "right", shards, [{}, { hot: true, run: true }, {}]);
    const config = s.box(0, 270, 160, 64, "Config");
    s.wire(config.port("top"), service.port("bottom"), { run: true, label: "shard list" });
    s.note(430, 340, "One user always hits one shard");
  },
};
