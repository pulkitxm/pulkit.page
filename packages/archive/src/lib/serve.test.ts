import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type StaticServer, serveDirectory } from "./serve.ts";

let root: string;
let server: StaticServer;

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "serve-"));
  for (const name of ["about", "zeroindex"]) {
    mkdirSync(join(root, name));
    writeFileSync(join(root, `${name}.html`), `${name} page`);
    writeFileSync(join(root, name, "index.html"), `${name} forward`);
  }
  server = serveDirectory(root, 0, false);
});

afterAll(async () => {
  await server.stop();
  rmSync(root, { recursive: true, force: true });
});

test.each(["about", "zeroindex"])("serves %s at its clean address", async (name) => {
  const page = await fetch(`${server.url}/${name}`, { redirect: "manual" });
  expect([page.status, await page.text()]).toEqual([200, `${name} page`]);
  const forward = await fetch(`${server.url}/${name}/`, { redirect: "manual" });
  expect([forward.status, await forward.text()]).toEqual([200, `${name} forward`]);
});
