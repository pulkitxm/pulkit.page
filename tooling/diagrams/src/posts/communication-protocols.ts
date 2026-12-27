import type { Drawings, Sketch } from "../lib/sketch.ts";
import type { Level } from "../lib/theme.ts";

const setup: Level[] = [1, 1, 1];
const exchange: Level[] = [4, 4];
const teardown: Level[] = [1, 1];

function legend(s: Sketch, y: number): void {
  s.tile(160, y - 10, 20, 1);
  s.note(190, y, "connection cost", "start");
  s.tile(392, y - 10, 20, 4);
  s.note(422, y, "your data", "start");
}

export const communicationProtocols: Drawings = {
  "tcp-3-way-handshake"(s) {
    s.sequence(
      ["Client", "Server"],
      [
        { from: 0, to: 1, text: "SYN" },
        { from: 1, to: 0, text: "SYN-ACK" },
        { from: 0, to: 1, text: "ACK" },
        { from: 0, to: 1, text: "now data can flow", hot: true, run: true },
      ],
      64,
    );
  },

  "tcp-2-way-teardown"(s) {
    s.sequence(
      ["Client", "Server"],
      [
        { from: 0, to: 1, text: "FIN" },
        { from: 1, to: 0, text: "ACK" },
      ],
      76,
    );
    s.note(340, 268, "Connection closed");
  },

  "protocol-layer-stack"(s) {
    const rows: { layer: string; parts: { label: string; w: number; level: Level }[] }[] = [
      { layer: "HTTP", parts: [{ label: "Request", w: 190, level: 5 }] },
      {
        layer: "TCP",
        parts: [
          { label: "TCP", w: 120, level: 3 },
          { label: "Request", w: 190, level: 5 },
        ],
      },
      {
        layer: "IP",
        parts: [
          { label: "IP", w: 120, level: 2 },
          { label: "TCP", w: 120, level: 3 },
          { label: "Request", w: 190, level: 5 },
        ],
      },
    ];
    for (const [index, row] of rows.entries()) {
      const y = index * 92;
      s.box(0, y, 130, 72, row.layer);
      let x = 680;
      for (const part of [...row.parts].reverse()) {
        x -= part.w;
        s.box(x, y, part.w - 4, 72, part.label, { level: part.level, round: 0 });
      }
    }
    s.note(340, 294, "Each layer wraps the one above it");
  },

  "http-1-1-flow"(s) {
    s.tiles(64, 0, 72, [[...setup, ...exchange, ...teardown]]);
    s.text(180, 104, "Handshake");
    s.text(375, 104, "Request");
    s.note(375, 132, "and response");
    s.text(531, 104, "Teardown");
    s.note(180, 132, "3 packets");
    s.note(531, 132, "2 packets");
    s.title(340, 196, "5 extra packets per request");
  },

  "connection-keep-alive"(s) {
    s.text(0, 0, "Without", { anchor: "start" });
    s.tiles(0, 24, 29, [
      [
        ...setup,
        ...exchange,
        ...teardown,
        ...setup,
        ...exchange,
        ...teardown,
        ...setup,
        ...exchange,
        ...teardown,
      ],
    ]);
    s.text(0, 112, "With keep-alive", { anchor: "start" });
    s.tiles(0, 136, 29, [[...setup, ...exchange, ...exchange, ...exchange, ...teardown]]);
    s.note(360, 151, "same three requests", "start");
    legend(s, 218);
  },

  "https-vs-ws"(s) {
    s.title(150, 0, "HTTP");
    s.title(530, 0, "WebSocket");
    const rows = 6;
    for (let row = 0; row < rows; row += 1) {
      const y = 36 + row * 44;
      const again = row % 2 === 0;
      const once = row === 0;
      s.tile(0, y, 300, again ? 1 : 4, again ? "Connect" : "Data", 40);
      s.tile(380, y, 300, once ? 1 : 4, once ? "Connect" : "Data", 40);
    }
    s.note(150, 330, "Pays again every time");
    s.note(530, 330, "Pays once");
  },

  "real-time-use-case"(s) {
    const uses = [
      { name: "Chat", note: "messages", both: true },
      { name: "Stock prices", note: "ticks", both: false },
      { name: "Games", note: "moves", both: true },
      { name: "Shared editing", note: "keystrokes", both: true },
    ];
    for (const [index, use] of uses.entries()) {
      const x = (index % 2) * 350;
      const y = Math.floor(index / 2) * 176;
      s.group(x, y, 330, 160);
      s.text(x + 165, y + 34, use.name);
      const client = s.tile(x + 28, y + 76, 48, 3);
      const server = s.tile(x + 254, y + 76, 48, 3);
      s.wire(server.port("left"), client.port("right"), {
        hot: true,
        both: use.both,
        run: true,
        label: use.note,
        side: "bottom",
      });
    }
  },

  "sse-flow"(s) {
    s.sequence(
      ["Client", "Server"],
      [
        { from: 0, to: 1, text: "GET /events" },
        { from: 1, to: 0, text: "200, text/event-stream" },
        { from: 1, to: 0, text: "price 150.25", hot: true, run: true },
        { from: 1, to: 0, text: "price 150.30", hot: true, run: true },
        { from: 1, to: 0, text: "price 149.99", hot: true, run: true },
      ],
      54,
    );
    s.note(340, 374, "The connection stays open");
  },
};
