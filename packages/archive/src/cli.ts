#!/usr/bin/env bun
import { spawnSync } from "node:child_process";
import process from "node:process";
import { fileURLToPath } from "node:url";

const commands = new Map([
  ["build", "build.ts"],
  ["dev", "dev.ts"],
  ["start", "start.ts"],
  ["clean", "clean.ts"],
  ["check-site", "check-site.ts"],
  ["check-browser", "check-browser.ts"],
]);
const [name = "", ...rest] = process.argv.slice(2);
const script = commands.get(name);
if (!script) {
  console.error(`Usage: archive <${[...commands.keys()].join("|")}>`);
  process.exit(1);
}
const path = fileURLToPath(new URL(`commands/${script}`, import.meta.url));
const result = spawnSync(process.execPath, [path, ...rest], { stdio: "inherit" });
process.exit(result.status ?? 1);
