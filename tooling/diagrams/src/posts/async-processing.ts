import type { Box } from "../lib/geometry.ts";
import type { Drawings, Sketch } from "../lib/sketch.ts";
import { ink, type Level } from "../lib/theme.ts";

function track(s: Sketch, y: number, label: string, levels: readonly Level[]): void {
  s.text(0, y + 20, label, { anchor: "start" });
  s.tiles(128, y, 40, [levels]);
}

export const asyncProcessing: Drawings = {
  sync(s) {
    const user = s.pill(0, 0, 170, "User");
    const server = s.box(510, -12, 170, 80, "Server");
    s.wire(
      user.port("right", 0.25),
      { ...server.port("left"), y: 14 },
      { label: "request", hot: true },
    );
    s.wire({ ...server.port("left"), y: 42 }, user.port("right", 0.75), {
      label: "response",
      side: "bottom",
    });
    track(s, 140, "Server", [0, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 0]);
    track(s, 200, "User", [4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4]);
    s.note(128, 268, "The user waits until the work is done", "start");
  },

  async(s) {
    const user = s.pill(0, 0, 170, "User");
    const server = s.box(510, -12, 170, 80, "Server");
    s.wire(
      user.port("right", 0.25),
      { ...server.port("left"), y: 14 },
      { label: "place order", hot: true },
    );
    s.wire({ ...server.port("left"), y: 42 }, user.port("right", 0.75), {
      label: "confirmed",
      side: "bottom",
    });
    track(s, 140, "Kitchen", [0, 0, 3, 3, 3, 3, 3, 3, 3, 3, 3, 0]);
    track(s, 200, "User", [4, 1, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]);
    s.note(128, 268, "The user is free after one short wait", "start");
  },

  "async-flow"(s) {
    const client = s.pill(0, 72, 110, "Client");
    const api = s.box(230, 60, 100, 80, "API");
    const queue = s.queue(410, 78, 20, [4, 3, 2]);
    s.wire(
      client.port("right", 0.25),
      { ...api.port("left"), y: 86 },
      { label: "request", hot: true },
    );
    s.wire({ ...api.port("left"), y: 114 }, client.port("right", 0.75), {
      label: "accepted",
      side: "bottom",
    });
    s.wire(api.port("right"), queue.port("left"), { run: true, hot: true });
    const workers = [0, 72, 144].map((y) => s.box(560, y, 120, 56, "Worker"));
    s.fan(queue, "right", workers, [{ run: true }, { run: true }, { run: true }]);
    const database = s.store(205, 236, 150, "Database", [[1, 2, 1, 3, 2]]);
    s.wire(api.port("bottom"), database.port("top"), { label: "save order" });
    const last = workers[2];
    if (last) {
      s.wire(last.port("bottom"), database.port("right"), { label: "update status", side: "top" });
    }
  },

  "message-queues"(s) {
    const producer = s.box(0, 0, 150, 88, "Orders", { note: "producer" });
    const queue = s.queue(224, 12, 40, [1, 2, 3, 4, 5].reverse() as Level[]);
    const consumer = s.box(530, 0, 150, 88, "Emails", { note: "consumer" });
    s.wire(producer.port("right"), queue.port("left"), { run: true, hot: true });
    s.wire(queue.port("right"), consumer.port("left"), { run: true, hot: true });
    s.text(queue.cx, 112, "Queue");
    s.note(340, 164, "Neither service knows about the other");
  },

  "message-buffering"(s) {
    const lit: Level[][] = [
      [5, 4, 4, 3, 3, 2, 2, 1],
      [5, 4, 4, 3, 3, 2, 2, 1],
      [5, 4, 3, 3, 2, 2, 1, 1],
      [4, 4, 3, 3, 2, 2, 1, 1],
    ];
    const orders = s.box(0, 26, 160, 104, "Orders", { level: 3 });
    s.group(230, 0, 220, 156);
    const pile = s.tiles(250, 46, 21, lit);
    const sms = s.box(520, 26, 160, 104, "SMS");
    s.text(340, 24, "Queue", { size: 18 });
    s.wire(orders.port("right"), { x: 230, y: 78, dx: -1, dy: 0 }, { run: true, hot: true });
    s.wire({ x: 450, y: 78, dx: 1, dy: 0 }, sms.port("left"), { run: true });
    s.title(80, 184, "50,000");
    s.note(80, 214, "per minute in");
    s.title(600, 184, "1,000");
    s.note(600, 214, "per minute out");
    s.note(pile.cx, 214, "Messages wait here");
  },

  "message-requque"(s) {
    s.queue(0, 108, 40, [4, 1, 1]);
    const first = s.box(470, 0, 210, 88, "Worker A", { note: "crashes", faded: true });
    const second = s.box(470, 196, 210, 88, "Worker B", { note: "finishes, deletes", level: 3 });
    s.wire({ x: 82, y: 108, dx: 0, dy: -1 }, first.port("left"), {
      label: "1. read, not deleted",
      side: "top",
      run: true,
    });
    s.wire({ x: 82, y: 172, dx: 0, dy: 1 }, second.port("left"), {
      label: "3. read again",
      side: "bottom",
      run: true,
      hot: true,
    });
    s.text(180, 128, "2. visibility timeout ends", { anchor: "start", size: 18 });
    s.note(180, 154, "the message shows up again", "start");
  },

  "image-processing"(s) {
    const api = s.box(0, 40, 140, 88, "Upload", { note: "API" });
    const queue = s.queue(212, 62, 20, [4, 3, 2]);
    const worker = s.box(372, 40, 130, 88, "Worker");
    s.wire(api.port("right"), queue.port("left"), { run: true, hot: true });
    s.wire(queue.port("right"), worker.port("left"), { run: true, hot: true });
    const storage = s.store(186, 210, 150, "Storage", [[4, 1, 1, 1, 1]], "original");
    s.wire(api.port("bottom"), storage.port("left"));
    s.wire(storage.port("right"), worker.port("bottom"));
    const sizes = [
      { side: 24, y: 0, label: "50" },
      { side: 56, y: 56, label: "200" },
      { side: 120, y: 144, label: "800" },
    ];
    const images: Box[] = [];
    for (const { side, y, label } of sizes) {
      const image = s.tile(560, y, side, 3);
      images.push(image);
      if (side > 40) {
        s.text(image.cx, image.cy, label, { color: ink(3), within: image });
      } else {
        s.text(596, image.cy, label, { anchor: "start" });
      }
    }
    s.fan(worker, "right", images, [{}, {}, {}]);
  },

  "amazon-sqs"(s) {
    s.title(340, 0, "Amazon SQS");
    const producer = s.box(0, 60, 140, 80, "Producer");
    const queue = s.queue(210, 68, 40, [5, 4, 3, 2, 1]);
    const consumer = s.box(540, 60, 140, 80, "Consumer");
    s.wire(producer.port("right"), queue.port("left"), { run: true, hot: true });
    s.wire(queue.port("right"), consumer.port("left"), { run: true, hot: true });
    s.note(queue.cx, 156, "kept up to 14 days");
    const dead = s.queue(275, 226, 40, [1, 1, 0]);
    s.wire(consumer.port("bottom"), dead.port("right"), {
      label: "keeps failing",
      side: "top",
      run: true,
    });
    s.text(dead.cx, 316, "Dead letter queue", { size: 18 });
  },

  rabbitmq(s) {
    s.title(340, 0, "RabbitMQ");
    const producer = s.box(0, 124, 130, 80, "Producer");
    const exchange = s.box(200, 124, 140, 80, "Exchange", { level: 3 });
    s.wire(producer.port("right"), exchange.port("left"), { run: true, hot: true });
    const routes: { key: string; levels: Level[] }[] = [
      { key: "image", levels: [4, 3, 2] },
      { key: "email", levels: [4, 3, 0] },
      { key: "sms", levels: [4, 0, 0] },
    ];
    const queues = routes.map((route, index) => s.queue(524, 52 + index * 80, 40, route.levels));
    s.fan(
      exchange,
      "right",
      queues,
      routes.map(() => ({ run: true, hot: true, bend: 0.25 })),
    );
    for (const [index, queue] of queues.entries()) {
      s.note(456, queue.cy - 17, routes[index]?.key ?? "");
    }
    s.note(340, 316, "A routing key picks the queue");
  },

  "streams-approach-1"(s) {
    const product = s.box(0, 104, 130, 80, "Product");
    const queue = s.queue(194, 122, 20, [4, 3, 2]);
    const consumer = s.box(346, 104, 134, 80, "Consumer");
    s.wire(product.port("right"), queue.port("left"), { run: true, hot: true });
    s.wire(queue.port("right"), consumer.port("left"), { run: true, hot: true });
    const search = s.box(550, 0, 130, 80, "Search", { note: "updated", level: 3 });
    const database = s.box(550, 104, 130, 80, "Counts", { note: "failed", faded: true });
    const suggestions = s.box(550, 208, 130, 80, "Training", { note: "never ran", faded: true });
    s.fan(
      consumer,
      "right",
      [search, database, suggestions],
      [{ hot: true }, { broken: true }, {}],
    );
    s.note(240, 248, "One failure leaves them out of step");
  },

  "streams-approach-2"(s) {
    const product = s.box(0, 104, 130, 80, "Product");
    const queues: Box[] = [];
    for (const [index, name] of ["Search", "Counts", "Training"].entries()) {
      const y = index * 104;
      const failed = index > 0;
      const queue = s.queue(260, y + 8, 40, failed ? [0, 0, 0] : [4, 3, 2]);
      const consumer = s.box(540, y, 140, 80, name, failed ? { faded: true } : {});
      queues.push(queue);
      s.wire(queue.port("right"), consumer.port("left"), { run: true, hot: !failed });
    }
    const sent = { run: true, hot: true };
    s.fan(product, "right", queues.slice(0, 2), [sent, { broken: true }]);
    s.note(340, 324, "A crash after the first write loses the other two");
  },

  "streams-approach-3"(s) {
    const product = s.box(0, 104, 130, 80, "Product");
    const log = s.queue(200, 112, 40, [1, 2, 3, 4, 5]);
    s.wire(product.port("right"), log.port("left"), { run: true, hot: true, bend: 0.5 });
    const groups = ["Search", "Counts", "Training"].map((name, index) =>
      s.box(540, index * 104, 140, 80, name),
    );
    s.fan(
      log,
      "right",
      groups,
      groups.map(() => ({ run: true, hot: true })),
    );
    s.text(log.cx, 92, "Kafka");
    s.note(log.cx, 200, "One write");
    s.note(340, 324, "Every group reads the same log");
  },

  "streams-vs-queues"(s) {
    s.title(150, 0, "Queue");
    s.title(530, 0, "Stream");
    const queue = s.queue(38, 44, 40, [1, 1, 1, 1, 4]);
    const consumer = s.box(65, 190, 170, 72, "Consumer", { level: 3 });
    s.wire({ x: 242, y: 108, dx: 0, dy: 1 }, consumer.port("top"), { run: true, hot: true });
    s.note(queue.cx, 296, "Read once, then deleted");
    const log = s.queue(406, 44, 40, [1, 2, 3, 4, 5]);
    const search = s.box(380, 190, 140, 72, "Search", { level: 3 });
    const counts = s.box(540, 190, 140, 72, "Counts", { level: 3 });
    s.wire({ x: 450, y: 108, dx: 0, dy: 1 }, search.port("top"), { run: true, hot: true });
    s.wire({ x: 610, y: 108, dx: 0, dy: 1 }, counts.port("top"), { run: true, hot: true });
    s.note(log.cx, 296, "Kept, each group has its place");
  },

  kafka(s) {
    s.title(340, 0, "Kafka");
    const levels: Level[] = [1, 1, 2, 2, 3, 3, 4, 5];
    const log = s.queue(0, 84, 52, levels, ["0", "1", "2", "3", "4", "5", "6", "7"]);
    const producer = s.box(558, 82, 122, 80, "Producer", { size: 20 });
    s.wire({ ...producer.port("left"), y: log.cy }, log.port("right"), { run: true, hot: true });
    s.note(0, 62, "oldest", "start");
    s.note(log.x + log.w, 62, "newest", "end");
    for (const [name, slot] of [
      ["Search", 1],
      ["Counts", 5],
    ] as const) {
      const at = 12 + slot * 56 + 26;
      const reader = s.box(at - 70, 224, 140, 64, name);
      s.wire(reader.port("top"), { x: at, y: 160, dx: 0, dy: 1 }, { hot: true });
    }
    s.note(340, 326, "Each group remembers its own offset");
  },

  "topics-partitions"(s) {
    const producer = s.box(0, 80, 130, 72, "Producer");
    const counts = [8, 5, 7];
    const partitions: Box[] = [];
    for (const [index, count] of counts.entries()) {
      const levels = Array.from({ length: 8 }, (_, at): Level => {
        if (at >= count) {
          return 0;
        }
        return Math.max(1, 5 - (count - 1 - at)) as Level;
      });
      const labels = levels.map((_, at) => (at < count ? String(at) : ""));
      const partition = s.queue(290, index * 84, 40, levels, labels);
      partitions.push(partition);
      s.note(232, partition.cy - 18, `partition ${index}`);
    }
    s.fan(
      producer,
      "right",
      partitions,
      partitions.map(() => ({ run: true, hot: true, bend: 0.2 })),
    );
    s.note(340, 276, "Order holds inside a partition, not across them");
  },

  pubsub(s) {
    s.title(130, 0, "Pull");
    s.title(510, 0, "Push");
    const consumer = s.box(50, 48, 160, 72, "Consumer");
    const broker = s.box(50, 236, 160, 72, "Queue");
    s.wire(consumer.port("bottom", 0.3), broker.port("top", 0.3), { label: "any?", side: "left" });
    s.wire(broker.port("top", 0.7), consumer.port("bottom", 0.7), { label: "no", side: "right" });
    const publisher = s.box(320, 142, 130, 72, "Redis", { level: 3 });
    const subscribers = [48, 142, 236].map((y) =>
      s.box(530, y, 150, 72, "Subscriber", { size: 20 }),
    );
    s.fan(
      publisher,
      "right",
      subscribers,
      subscribers.map(() => ({ run: true, hot: true })),
    );
    s.note(130, 342, "Asks again and again");
    s.note(510, 342, "Sent the moment it arrives");
  },
};
