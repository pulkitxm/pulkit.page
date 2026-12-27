import { tree } from "../../lib/patterns.ts";
import { short } from "../../lib/sketch.ts";

export const cachingInline = short({
  "live-stream"(s) {
    const user = s.pill(0, 8, 130, "Viewer");
    const edge = s.box(250, 0, 180, 72, "CDN edge", { note: "last 15 minutes", level: 4 });
    const origin = s.box(540, 0, 140, 72, "Origin", { note: "all of it" });
    s.wire(user.port("right"), edge.port("left"), { both: true, hot: true, label: "near" });
    s.wire(edge.port("right"), origin.port("left"), { run: true, label: "far" });
  },
  "read-replicas"(s) {
    tree(
      s,
      { label: "Master", note: "all writes" },
      [1, 2, 3].map((index) => ({ label: `Replica ${index}`, note: "reads", level: 4 as const })),
    );
  },
  shards(s) {
    tree(s, { label: "API" }, [
      { label: "Shard 1", note: "A to I", level: 4 },
      { label: "Shard 2", note: "J to R", level: 4 },
      { label: "Shard 3", note: "S to Z", level: 4 },
    ]);
  },
  "far-server"(s) {
    const user = s.pill(0, 8, 170, "User, US");
    const server = s.box(500, 0, 180, 72, "Server", { note: "India" });
    s.wire(user.port("right"), server.port("left"), {
      both: true,
      run: true,
      label: "across the Atlantic, twice",
    });
  },
  "near-server"(s) {
    const user = s.pill(0, 8, 170, "User, US");
    const edge = s.box(250, 0, 180, 72, "CDN", { note: "US", level: 4 });
    s.box(500, 0, 180, 72, "Server", { note: "India", faded: true });
    s.wire(user.port("right"), edge.port("left"), { both: true, hot: true });
  },
});
