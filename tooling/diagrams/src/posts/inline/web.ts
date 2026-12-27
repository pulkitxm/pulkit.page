import { frames, pairs, steps, tree } from "../../lib/patterns.ts";
import { short } from "../../lib/sketch.ts";
import type { Level } from "../../lib/theme.ts";

function even(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index / (count - 1));
}

const easeOut = even(9).map((time) => 1 - (1 - time) ** 2);

export const cookieSync = short({
  mismatch(s) {
    s.text(300, 0, "Server");
    s.text(570, 0, "Browser");
    const lines = [
      ["theme", "light", "dark"],
      ["sidebar", "224", "300"],
      ["panel", "open", "collapsed"],
    ] as const;
    for (const [index, [name, before, after]] of lines.entries()) {
      const y = 26 + index * 64;
      s.text(0, y + 26, name, { anchor: "start" });
      s.box(180, y, 240, 52, before, { level: 1 });
      s.box(450, y, 230, 52, after, { level: 5 });
    }
    s.note(340, 244, "First the defaults show, then the saved values: a flash");
  },
  lifecycle(s) {
    steps(s, [
      "A script copies localStorage to a cookie",
      "The server reads the cookie and renders",
      "React starts from the same values",
      "Each change saves state, storage and cookie",
    ]);
  },
  "first-visit"(s) {
    s.sequence(
      ["Browser", "Server"],
      [
        { from: 0, to: 1, text: "request, no cookie" },
        { from: 1, to: 0, text: "HTML with defaults" },
      ],
    );
  },
  "later-visits"(s) {
    s.sequence(
      ["Browser", "Server"],
      [
        { from: 0, to: 1, text: "request with the cookie", hot: true },
        { from: 1, to: 0, text: "HTML with your values", hot: true },
      ],
    );
  },
});

export const cronJobs = short({
  fields(s) {
    const fields = [
      ["minute", "0 to 59"],
      ["hour", "0 to 23"],
      ["day", "1 to 31"],
      ["month", "1 to 12"],
      ["weekday", "0 to 7"],
    ] as const;
    for (const [index, [name, range]] of fields.entries()) {
      const x = index * 142;
      s.box(x, 0, 112, 96, "*", {
        level: (5 - index) as Level,
        round: 0,
        size: 56,
        font: "pixel",
      });
      s.text(x + 56, 124, name);
      s.note(x + 56, 152, range);
    }
    s.note(340, 194, "For the weekday, 0 and 7 are both Sunday");
  },
});

export const partialClones = short({
  "commit-tree"(s) {
    const commit = s.box(0, 94, 120, 56, "commit", { level: 3 });
    const root = s.box(170, 94, 130, 56, "root tree");
    const readme = s.box(350, 0, 140, 56, "README.md", { level: 1, size: 20 });
    const src = s.box(350, 94, 140, 56, "src/");
    const assets = s.box(350, 246, 140, 56, "assets/");
    const files = [
      s.box(540, 60, 140, 56, "index.ts", { level: 1, size: 20 }),
      s.box(540, 128, 140, 56, "utils.ts", { level: 1, size: 20 }),
      s.box(540, 206, 140, 64, "demo.mp4", { level: 5, size: 20, note: "30 MB" }),
      s.box(540, 278, 140, 64, "hero.png", { level: 4, size: 20, note: "2 MB" }),
    ];
    s.wire(commit.port("right"), root.port("left"), { hot: true });
    s.wire(root.port("right"), src.port("left"));
    s.wire(root.port("top"), readme.port("left"));
    s.wire(root.port("bottom"), assets.port("left"));
    s.fan(src, "right", files.slice(0, 2), []);
    s.fan(assets, "right", files.slice(2), []);
  },
  "three-cuts"(s) {
    pairs(
      s,
      [
        [{ label: "--depth" }, { label: "Commits", note: "the history" }],
        [{ label: "--filter" }, { label: "Blobs", note: "the content" }],
        [{ label: "sparse-checkout" }, { label: "Files", note: "on your disk" }],
      ],
      "cuts",
    );
  },
});

export const worktrees = short({
  "one-repository"(s) {
    tree(s, { label: "Repository", note: "history, config" }, [
      { label: "Main checkout", note: "main" },
      { label: "Worktree A", note: "feat" },
      { label: "Worktree B", note: "hotfix" },
    ]);
    s.note(340, 268, "Each one has its own HEAD, index and files");
  },
});

export const mcpInline = short({
  architecture(s) {
    const chain = [
      s.box(0, 0, 130, 76, "IDE", { note: "Cursor" }),
      s.box(180, 0, 140, 76, "Next.js", { note: "/api/mcp" }),
      s.box(370, 0, 140, 76, "MCP", { note: "with auth", level: 3 }),
      s.box(560, 0, 120, 76, "Hono", { note: "your API" }),
    ];
    for (const [index, box] of chain.entries()) {
      const next = chain[index + 1];
      if (next) {
        s.wire(box.port("right"), next.port("left"), { hot: true });
      }
    }
    const offers = (
      [
        ["Tools", "from OpenAPI"],
        ["Resources", "chosen GETs"],
        ["Prompts", "hand-written"],
      ] as const
    ).map(([name, note], index) =>
      s.box(200 + index * 165, 156, 150, 76, name, { note, level: 4 }),
    );
    const hub = chain[2];
    if (hub) {
      s.fan(hub, "bottom", offers, [{ bend: 0.5 }, {}, { bend: 0.5 }]);
    }
  },
});

export const motionPsychology = short({
  linear(s) {
    frames(s, 0, "Linear", even(9));
    s.note(410, 90, "Every frame moves the same distance");
  },
  "ease-out"(s) {
    frames(s, 0, "Ease-out", easeOut);
    s.note(410, 90, "Fast at the start, slowing to a stop");
  },
});

export const smoothScroll = short({
  "jump-or-glide"(s) {
    frames(s, 0, "Native", even(4));
    frames(s, 100, "Smooth", easeOut);
    s.note(410, 192, "Native jumps between stops, smooth glides and settles");
  },
});

export const protocolsInline = short({
  "client-server"(s) {
    s.sequence(
      ["Client", "Server"],
      [
        { from: 0, to: 1, text: "give me profile 123" },
        { from: 1, to: 0, text: "here is profile 123", hot: true },
      ],
    );
  },
});

export const graphInline = short({
  "orders-as-graph"(s) {
    const user = s.pill(0, 0, 130, "User", { level: 4 });
    const order = s.pill(275, 0, 130, "Order", { level: 3 });
    const product = s.pill(550, 0, 130, "Product", { level: 2 });
    s.wire(user.port("right"), order.port("left"), { hot: true, label: "placed" });
    s.wire(order.port("right"), product.port("left"), { hot: true, label: "contains" });
  },
});
