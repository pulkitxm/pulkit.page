import { statSync, watch } from "node:fs";
import { connect } from "node:net";
import { join, normalize } from "node:path";
import process from "node:process";
import { withoutTrailingSlash } from "@pulkit/shared/page-routes";
import { mounts } from "./mounts.ts";

const root = join(import.meta.dir, "..");
const output = ".cache/live";
const dist = join(root, output);
const listeners = new Set<ReadableStreamDefaultController<string>>();
const client = `<script type="module">
const events = new EventSource("/live-reload");
events.addEventListener("style", () => {
  for (const link of document.querySelectorAll('link[rel="stylesheet"][href^="/styles.css"], link[href^="/writing.css"]')) {
    link.href = new URL(link.href).pathname + "?" + Date.now();
  }
});
events.addEventListener("page", () => location.reload());
</script>`;
const waiting = new Set<string>();
let building = build(["libraries", "scripts", "styles", "tiles", "pages"]);
let pending: ReturnType<typeof setTimeout> | undefined;
let seen = Date.now();

async function build(steps: readonly string[]): Promise<boolean> {
  const task = Bun.spawn(["bun", join(import.meta.dir, "build.ts"), ...steps], {
    cwd: root,
    env: { ...process.env, SITE_OUTPUT: output },
    stdout: "inherit",
    stderr: "inherit",
  });
  return (await task.exited) === 0;
}

async function rebuild(): Promise<void> {
  await building;
  const steps = [...waiting];
  waiting.clear();
  if (steps.length === 0) {
    return;
  }
  building = build(steps);
  if (await building) {
    const event = steps.every((step) => step === "styles") ? "style" : "page";
    for (const listener of listeners) {
      listener.enqueue(`event: ${event}\ndata: ready\n\n`);
    }
  }
}

function subscribe(): Response {
  let listener: ReadableStreamDefaultController<string>;
  const stream = new ReadableStream<string>({
    start(controller) {
      listener = controller;
      listeners.add(controller);
      controller.enqueue("retry: 500\n\n");
    },
    cancel() {
      listeners.delete(listener);
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store" },
  });
}

function candidates(path: string): string[] {
  return [
    join(dist, path),
    ...mounts
      .filter((mount) => path.startsWith(`/${mount.path}/`))
      .map((mount) => join(mount.source, path.slice(mount.path.length + 1))),
  ];
}

async function find(path: string): Promise<Bun.BunFile | undefined> {
  const files = candidates(path).map((candidate) => Bun.file(candidate));
  const found = await Promise.all(files.map((file) => file.exists()));
  return files[found.indexOf(true)];
}

async function page(file: Bun.BunFile, status: number): Promise<Response> {
  return new Response((await file.text()).replace("</head>", `${client}</head>`), {
    status,
    headers: { "Cache-Control": "no-cache", "Content-Type": "text/html;charset=utf-8" },
  });
}

async function respond(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = normalize(decodeURIComponent(url.pathname));
  if (path === "/live-reload") {
    return subscribe();
  }
  await building;
  const file = (await find(path === "/" ? "/index.html" : path)) ?? (await find(`${path}.html`));
  if (file) {
    return file.type.startsWith("text/html")
      ? page(file, 200)
      : new Response(file, { headers: { "Cache-Control": "no-cache" } });
  }
  const clean = withoutTrailingSlash(path);
  return clean !== path && (await find(`${clean}.html`))
    ? Response.redirect(`${clean}${url.search}`, 307)
    : page(Bun.file(join(dist, "404.html")), 404);
}

function isTaken(candidate: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect(candidate, "localhost");
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
}

async function freePort(first: number): Promise<number> {
  return (await isTaken(first)) ? freePort(first + 1) : first;
}

function stepsFor(file: string): string[] {
  if (file.endsWith(".css")) {
    return ["styles"];
  }
  if (file.startsWith("scripts/")) {
    return ["scripts", "pages"];
  }
  if (file.startsWith("assets/builds/") || file === "site/tiles.ts") {
    return ["tiles", "pages"];
  }
  return /^(?:site|builds|assets)\//.test(file) ? ["pages"] : [];
}

watch(root, { recursive: true }, (_event, file) => {
  const steps = file ? stepsFor(file) : [];
  if (!file || steps.length === 0) {
    return;
  }
  const changed = statSync(join(root, file), { throwIfNoEntry: false })?.mtimeMs ?? Date.now();
  if (changed <= seen) {
    return;
  }
  seen = changed;
  for (const step of steps) {
    waiting.add(step);
  }
  clearTimeout(pending);
  pending = setTimeout(rebuild, 150);
});
const port = await freePort(Number(process.env.PORT ?? 3002));
const server = Bun.serve({ hostname: "localhost", port, idleTimeout: 0, fetch: respond });
process.stdout.write(`Live at ${server.url}\n`);
