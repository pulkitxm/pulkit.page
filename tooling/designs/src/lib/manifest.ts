import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

const manifestFile = "tooling/designs/captures.json";
export const screenshotDirectory = "apps/page/assets/content/designs";
const versionsDirectory = "versions";

const manifestSchema = z.record(
  z.string().regex(/^v\d+$/),
  z.object({ source: z.string().regex(/^[a-f0-9]{64}$/) }).strict(),
);

export type Manifest = z.infer<typeof manifestSchema>;

export function readManifest(root: string): Manifest {
  const file = join(root, manifestFile);
  return existsSync(file) ? manifestSchema.parse(JSON.parse(readFileSync(file, "utf8"))) : {};
}

export function writeManifest(root: string, manifest: Manifest): void {
  const sorted = Object.fromEntries(
    Object.entries(manifest).sort(([left], [right]) => versionNumber(left) - versionNumber(right)),
  );
  writeFileSync(join(root, manifestFile), `${JSON.stringify(sorted, null, 2)}\n`);
}

export function versionNumber(version: string): number {
  return Number(version.slice(1));
}

export function listVersions(root: string): string[] {
  return readdirSync(join(root, versionsDirectory), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^v\d+$/.test(entry.name))
    .map((entry) => entry.name)
    .sort((left, right) => versionNumber(left) - versionNumber(right));
}

export function screenshotPath(version: string): string {
  return join(screenshotDirectory, `${version}.webp`);
}
