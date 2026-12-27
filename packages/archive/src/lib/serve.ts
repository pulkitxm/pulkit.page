import { existsSync, statSync } from "node:fs";
import { basename, join, normalize } from "node:path";

export interface StaticServer {
  url: string;
  stop: () => Promise<void>;
}

function resolveFile(root: string, pathname: string): string | undefined {
  const decoded = decodeURIComponent(pathname);
  const safe = normalize(decoded).replace(/^(\.\.(\/|\\|$))+/, "");
  const candidate = join(root, safe);
  if (!candidate.startsWith(root)) {
    return undefined;
  }
  const file = [candidate, `${candidate}.html`].find(
    (path) => existsSync(path) && statSync(path).isFile(),
  );
  if (file) {
    return file;
  }
  const index = join(candidate, "index.html");
  return existsSync(index) ? index : undefined;
}

function respond(root: string, request: Request): Response {
  const url = new URL(request.url);
  const file = resolveFile(root, url.pathname);
  if (file) {
    const directory = !(url.pathname.endsWith("/") || /\.[a-z0-9]+$/i.test(url.pathname));
    if (directory && basename(file) === "index.html") {
      return Response.redirect(`${url.pathname}/${url.search}`, 301);
    }
    return new Response(Bun.file(file));
  }
  const notFound = join(root, "404.html");
  return existsSync(notFound)
    ? new Response(Bun.file(notFound), { status: 404, headers: { "Content-Type": "text/html" } })
    : new Response("Not found", { status: 404 });
}

export function serveDirectory(directory: string, port: number, strict: boolean): StaticServer {
  const root = normalize(directory);
  for (let candidate = port; candidate < port + 50; candidate++) {
    try {
      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: candidate,
        fetch: (request) => respond(root, request),
      });
      return { url: `http://127.0.0.1:${server.port}`, stop: () => server.stop(true) };
    } catch (error) {
      if (strict || port === 0) {
        throw error;
      }
    }
  }
  throw new Error(`No free port from ${port}`);
}
