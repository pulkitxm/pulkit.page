import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { buildSite } from "@pulkit/archive/build";
import { serveDirectory } from "@pulkit/archive/serve";
import { repositoryFiles, repositoryRoot } from "@pulkit/shared/repository";
import { captureScreenshot } from "../lib/capture.ts";
import { differsVisibly, encodeScreenshot } from "../lib/compare.ts";
import {
  listVersions,
  readManifest,
  screenshotDirectory,
  screenshotPath,
  writeManifest,
} from "../lib/manifest.ts";
import { sourceHash } from "../lib/source-hash.ts";

const args = process.argv.slice(2);
const force = args.includes("--force");
const requested = args.filter((arg) => arg !== "--force");
process.chdir(repositoryRoot);
const files = repositoryFiles();
const manifest = readManifest(repositoryRoot);
const versions = listVersions(repositoryRoot).filter(
  (version) => requested.length === 0 || requested.includes(version),
);
mkdirSync(screenshotDirectory, { recursive: true });

async function capture(version: string): Promise<Buffer> {
  const root = join(repositoryRoot, "versions", version);
  await buildSite({ root, minify: true, production: false });
  const server = serveDirectory(join(root, "dist"), 0, false);
  try {
    return await encodeScreenshot(await captureScreenshot(`${server.url}/`));
  } finally {
    await server.stop();
  }
}

for (const version of versions) {
  const source = sourceHash(repositoryRoot, version, files);
  const output = screenshotPath(version);
  const current = existsSync(output);
  if (!force && current && manifest[version]?.source === source) {
    console.log(`${version}: unchanged sources, kept ${output}`);
    continue;
  }
  const next = await capture(version);
  if (current && !(await differsVisibly(readFileSync(output), next))) {
    console.log(`${version}: sources changed without a visible difference, kept ${output}`);
  } else {
    writeFileSync(output, next);
    console.log(`${version}: captured ${output} (${Math.round(next.length / 1024)} KiB)`);
  }
  manifest[version] = { source };
}
writeManifest(repositoryRoot, manifest);
