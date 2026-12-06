import { existsSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { failWith } from "@pulkit/shared/failures";
import { requestedPort } from "../lib/port.ts";
import { serveDirectory } from "../lib/serve.ts";

const dist = join(process.cwd(), "dist");
if (!existsSync(join(dist, "index.html"))) {
  failWith("No built site found. Run `bun run build` first.");
}
const { port, strict } = requestedPort();
const server = serveDirectory(dist, port, strict);
console.log(`Serving dist at ${server.url}/`);
