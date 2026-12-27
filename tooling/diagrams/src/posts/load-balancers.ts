import type { Box } from "../lib/geometry.ts";
import type { Drawings, Sketch } from "../lib/sketch.ts";
import type { Level } from "../lib/theme.ts";

function rotation(
  s: Sketch,
  servers: readonly { name: string; note?: string; requests: readonly number[] }[],
  round: number,
): void {
  const balancer = s.box(0, 74, 130, 120, "Balancer", { level: 3 });
  const boxes = servers.map((server, index) => {
    const y = index * 98;
    const levels = server.requests.map(
      (request) => (4 - Math.floor((request - 1) / round)) as Level,
    );
    s.tiles(404, y + 4, 64, [levels], [server.requests.map(String)]);
    return s.box(230, y, 150, 72, server.name, server.note ? { note: server.note } : {});
  });
  s.fan(
    balancer,
    "right",
    boxes,
    boxes.map(() => ({ hot: true })),
  );
}

export const loadBalancers: Drawings = {
  overview(s) {
    const balancer = s.box(260, 0, 160, 248, "Balancer", { level: 4 });
    for (const [index, y] of [0, 88, 176].entries()) {
      const client = s.pill(0, y + 8, 130, "Client");
      const server = s.box(540, y, 140, 72, `Server ${index + 1}`);
      s.wire(client.port("right"), { ...balancer.port("left"), y: client.cy });
      s.wire({ ...balancer.port("right"), y: server.cy }, server.port("left"), { hot: true });
    }
    s.note(340, 288, "Clients never see the servers");
  },

  "single-point-of-contact"(s) {
    const address = s.box(230, 72, 250, 104, "api.pulkitxm.com", {
      note: "never changes",
      level: 5,
      size: 20,
      font: "mono",
    });
    const clients = [0, 96, 192].map((y) => s.pill(0, y, 120, "Client"));
    s.fan(
      address,
      "left",
      clients,
      clients.map(() => ({ hot: true })),
      true,
    );
    s.group(550, 0, 130, 248);
    for (const y of [16, 92, 168]) {
      s.box(562, y, 106, 64, "Server", { size: 20 });
    }
    s.wire(address.port("right"), { x: 550, y: 124, dx: -1, dy: 0 });
    s.note(340, 288, "The servers behind it can come and go");
  },

  "request-flow"(s) {
    s.sequence(
      ["Client", "Balancer", "Server 2"],
      [
        { from: 0, to: 1, text: "GET /login" },
        { from: 1, to: 2, text: "same request", hot: true },
        { from: 2, to: 1, text: "response", hot: true },
        { from: 1, to: 0, text: "response" },
      ],
      62,
    );
    s.note(340, 356, "The client only ever talks to the balancer");
  },

  "round-robin"(s) {
    rotation(
      s,
      [
        { name: "Server 1", requests: [1, 4, 7] },
        { name: "Server 2", requests: [2, 5, 8] },
        { name: "Server 3", requests: [3, 6, 9] },
      ],
      3,
    );
    s.note(340, 308, "Requests go to each server in turn");
  },

  "weighted-round-robin"(s) {
    rotation(
      s,
      [
        { name: "4 GB", note: "weight 1", requests: [1, 5] },
        { name: "8 GB", note: "weight 2", requests: [2, 3, 6, 7] },
        { name: "4 GB", note: "weight 1", requests: [4, 8] },
      ],
      4,
    );
    s.note(340, 308, "Twice the memory, twice the requests");
  },

  "least-connections"(s) {
    const balancer = s.box(0, 74, 130, 120, "Balancer", { level: 3 });
    const servers = [5, 2, 8].map((open, index) => {
      const y = index * 98;
      const chosen = open === 2;
      s.tiles(404, y + 20, 32, [Array.from({ length: open }, (): Level => (chosen ? 4 : 1))]);
      return s.box(230, y, 150, 72, `Server ${index + 1}`, chosen ? { level: 5 } : {});
    });
    s.fan(balancer, "right", servers, [{}, { hot: true, run: true }, {}]);
    s.note(340, 308, "The next request goes to the least busy one");
  },

  "hash-based"(s) {
    const hash = s.box(250, 70, 170, 108, "hash % 3", { level: 3 });
    const users = ["User 123", "User 456", "User 789"].map((user, index) =>
      s.pill(0, index * 96, 150, user),
    );
    const servers = [0, 1, 2].map((index) =>
      s.box(530, index * 88, 150, 72, `Server ${index + 1}`, index === 1 ? { level: 5 } : {}),
    );
    s.fan(hash, "left", users, [{ hot: true, run: true }, {}, {}], true);
    s.fan(hash, "right", servers, [{}, { hot: true, run: true }, {}]);
    s.note(340, 300, "User 123 lands on server 2 every time");
  },

  scalability(s) {
    const rows: { name: string; note: string; levels: Level[] }[] = [
      { name: "Traffic", note: "150 a second", levels: [4, 4, 4, 4, 4, 4] },
      { name: "1 server", note: "handles 100", levels: [2, 2, 2, 2] },
      { name: "2 servers", note: "handle 200", levels: [2, 2, 2, 2, 3, 3, 3, 3] },
    ];
    for (const [index, row] of rows.entries()) {
      const y = index * 100;
      s.text(0, y + 18, row.name, { anchor: "start" });
      s.note(0, y + 46, row.note, "start");
      s.tiles(170, y, 58, [row.levels]);
    }
    s.note(430, 129, "50 a second time out", "start");
  },

  availability(s) {
    const balancer = s.box(0, 74, 130, 120, "Balancer", { level: 3 });
    const servers = [
      { name: "Server 1", requests: [1, 3] },
      { name: "Server 2", requests: [] },
      { name: "Server 3", requests: [2, 4] },
    ];
    const boxes: Box[] = [];
    for (const [index, server] of servers.entries()) {
      const y = index * 98;
      const down = server.requests.length === 0;
      boxes.push(s.box(250, y, 170, 72, server.name, down ? { faded: true, note: "crashed" } : {}));
      if (down) {
        s.note(444, y + 36, "gets no requests", "start");
      } else {
        s.tiles(444, y + 4, 64, [[4, 4]], [server.requests.map(String)]);
      }
    }
    s.fan(balancer, "right", boxes, [{ hot: true }, { broken: true }, { hot: true }]);
    s.note(340, 308, "Health checks find the dead server");
  },
};
