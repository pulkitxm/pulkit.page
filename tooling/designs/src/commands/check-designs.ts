import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { reportFailures } from "@pulkit/shared/failures";
import { repositoryRoot } from "@pulkit/shared/repository";
import sharp from "sharp";
import { viewport } from "../lib/capture.ts";
import { listVersions, readManifest, screenshotPath, versionNumber } from "../lib/manifest.ts";

const designsPage = "apps/page/content/designs.md";
const failures: string[] = [];
const versions = listVersions(repositoryRoot);
const manifest = readManifest(repositoryRoot);
const page = readFileSync(join(repositoryRoot, designsPage), "utf8");

for (const version of versions) {
  const screenshot = screenshotPath(version);
  if (!manifest[version]) {
    failures.push(`${version}: missing from the capture manifest; run bun run designs:capture`);
  }
  if (existsSync(join(repositoryRoot, screenshot))) {
    const { format, width, height } = await sharp(join(repositoryRoot, screenshot)).metadata();
    if (format !== "webp" || width !== viewport.width || height !== viewport.height) {
      failures.push(`${screenshot}: expected a ${viewport.width}x${viewport.height} WebP capture`);
    }
  } else {
    failures.push(`${screenshot}: missing capture; run bun run designs:capture`);
  }
  for (const reference of [
    `/${screenshot.replace(/^apps\/page\//, "")}`,
    `https://${version}.pulkit.page/`,
  ]) {
    if (!page.includes(reference)) {
      failures.push(`${designsPage}: missing ${reference}`);
    }
  }
}
for (const version of Object.keys(manifest)) {
  if (!versions.includes(version)) {
    failures.push(
      `${version}: listed in the capture manifest without a versions/${version} workspace`,
    );
  }
}
const headings = [...page.matchAll(/^## (v\d+)$/gm)].map((match) => match[1] ?? "");
const newestFirst = [...versions].sort((left, right) => versionNumber(right) - versionNumber(left));
if (headings.join(",") !== newestFirst.join(",")) {
  failures.push(`${designsPage}: sections must list ${newestFirst.join(", ")} newest first`);
}
reportFailures(
  failures,
  `Verified captures and listings for ${versions.length} portfolio versions`,
);
