import { watch } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { errorMessage } from "@pulkit/shared/failures";
import { buildSite } from "../lib/build.ts";
import { requestedPort } from "../lib/port.ts";
import { serveDirectory } from "../lib/serve.ts";

const root = process.cwd();
const watched = ["pages", "partials", "scripts", "assets", "styles.css"];

async function rebuild(): Promise<void> {
  const startedAt = performance.now();
  try {
    const pages = await buildSite({ root, minify: false, production: false });
    console.log(`Built ${pages} pages in ${Math.round(performance.now() - startedAt)} ms`);
  } catch (error) {
    console.error(errorMessage(error));
  }
}

await rebuild();
const { port, strict } = requestedPort();
const server = serveDirectory(join(root, "dist"), port, strict);
console.log(`Development server at ${server.url}/`);
let pending: ReturnType<typeof setTimeout> | undefined;
watch(root, { recursive: true }, (_event, file) => {
  if (!(file && watched.some((path) => file === path || file.startsWith(`${path}/`)))) {
    return;
  }
  clearTimeout(pending);
  pending = setTimeout(rebuild, 80);
});
