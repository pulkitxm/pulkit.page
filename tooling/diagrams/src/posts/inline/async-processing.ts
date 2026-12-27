import { type Sketch, short } from "../../lib/sketch.ts";
import { type Level, theme } from "../../lib/theme.ts";

function lane(s: Sketch, y: number, product: string, partition: number, result: string): void {
  const parts = [product, `Partition ${partition}`, `Consumer ${partition + 1}`, result];
  const boxes = parts.map((part, index) =>
    s.box(index * 180, y, 140, 56, part, { level: index === 3 ? 4 : 0, size: 20 }),
  );
  for (const [index, box] of boxes.entries()) {
    const next = boxes[index + 1];
    if (next) {
      s.wire(box.port("right"), next.port("left"));
    }
  }
}

export const asyncInline = short({
  "dead-letter-queue"(s) {
    const queue = s.queue(0, 72, 34, [4, 3, 2, 1]);
    const consumer = s.box(240, 65, 150, 72, "Consumer", { level: 3 });
    const done = s.box(490, 0, 190, 72, "Success", { note: "deleted" });
    const dead = s.box(490, 130, 190, 72, "Dead letters", { note: "kept to inspect", level: 4 });
    s.wire(queue.port("right"), consumer.port("left"), { run: true, hot: true });
    s.wire(consumer.port("right", 0.3), done.port("left"));
    s.wire(consumer.port("bottom"), dead.port("left"), { hot: true });
    s.note(390, 186, "3 failures");
  },

  "more-workers"(s) {
    const queue = s.store(0, 58, 200, "1,000 messages", [
      [4, 4, 3, 3, 2],
      [2, 2, 1, 1, 1],
    ]);
    const workers = [1, 2, 3, 4].map((worker, index) =>
      s.box(460, index * 72, 220, 56, `Worker ${worker}`, { level: 3 }),
    );
    s.fan(
      queue,
      "right",
      workers,
      workers.map(() => ({ run: true, hot: true })),
    );
  },

  "partition-key"(s) {
    s.title(0, 0, "No key: the count ends at 1", "start");
    lane(s, 32, "Product A", 0, "count 1");
    lane(s, 100, "Product B", 1, "count 1");
    s.title(0, 208, "Category key: it ends at 2", "start");
    const products = ["Product A", "Product B"].map((product, index) =>
      s.box(0, 240 + index * 68, 140, 56, product, { size: 20 }),
    );
    const partition = s.box(180, 274, 140, 56, "Partition 0", { size: 20 });
    const consumer = s.box(360, 274, 140, 56, "Consumer 1", { size: 20 });
    const count = s.box(540, 274, 140, 56, "count 2", { size: 20, level: 5 });
    for (const product of products) {
      s.wire(product.port("right"), partition.port("left"), { hot: true });
    }
    s.wire(partition.port("right"), consumer.port("left"), { hot: true });
    s.wire(consumer.port("right"), count.port("left"), { hot: true });
  },

  "consumer-groups"(s) {
    s.title(90, 0, "Search");
    s.title(340, 0, "Topic");
    s.title(590, 0, "Counter");
    const partitions = [0, 1, 2].map((index) =>
      s.box(260, 34 + index * 76, 160, 60, `Partition ${index}`, { level: 3 }),
    );
    for (const [index, partition] of partitions.entries()) {
      const consumer = s.box(0, 34 + index * 76, 180, 60, `Consumer ${index + 1}`);
      s.wire(partition.port("left"), consumer.port("right"));
    }
    const first = s.box(500, 72, 180, 60, "Consumer A");
    const second = s.box(500, 186, 180, 60, "Consumer B");
    const [zero, one, two] = partitions;
    if (zero && one && two) {
      s.wire(zero.port("right"), first.port("left", 0.3));
      s.wire(one.port("right"), first.port("left", 0.7));
      s.wire(two.port("right"), second.port("left"));
    }
  },

  retention(s) {
    const days: { day: string; from: number; to: number }[] = [
      { day: "Day 1", from: 0, to: 3 },
      { day: "Day 4", from: 0, to: 8 },
      { day: "Day 8", from: 3, to: 12 },
    ];
    for (const [index, { day, from, to }] of days.entries()) {
      s.text(0, index * 60 + 21, day, { anchor: "start" });
      s.tiles(130, index * 60, 42, [
        Array.from({ length: 12 }, (_, at): Level => (at >= from && at < to ? 3 : 0)),
      ]);
    }
    s.note(340, 196, "After 7 days the oldest messages are deleted");
  },

  "feature-flag"(s) {
    const admin = s.box(0, 34, 150, 72, "Admin", { note: "flips a flag" });
    const redis = s.box(230, 34, 150, 72, "Redis", { note: "Pub/Sub", level: 3 });
    s.tiles(
      460,
      16,
      20,
      Array.from({ length: 5 }, () => Array.from({ length: 10 }, (): Level => 4)),
    );
    s.wire(admin.port("right"), redis.port("left"), { hot: true });
    s.path(
      [
        { x: 388, y: 70 },
        { x: 450, y: 70 },
      ],
      theme.accent,
      { run: true },
    );
    s.note(569, 150, "50 servers, all at once");
  },

  "no-buffering"(s) {
    const lines: { name: string; states: Level[] }[] = [
      { name: "Subscriber A", states: [1, 1, 5, 1, 5] },
      { name: "Subscriber B", states: [0, 1, 5, 1, 5] },
      { name: "Subscriber C", states: [0, 0, 0, 1, 5] },
    ];
    for (const time of [0, 1, 2, 3, 4]) {
      s.note(217 + time * 102, 0, `t=${time}`);
    }
    for (const [index, line] of lines.entries()) {
      s.text(0, 48 + index * 60, line.name, { anchor: "start" });
      for (const [time, level] of line.states.entries()) {
        s.shape(168 + time * 102, 24 + index * 60, 98, 50, level);
      }
    }
    for (const [index, [level, label]] of (
      [
        [0, "offline"],
        [1, "connected"],
        [5, "message"],
      ] as const
    ).entries()) {
      s.shape(172 + index * 140, 218, 18, 18, level);
      s.note(198 + index * 140, 227, label, "start");
    }
  },
});
