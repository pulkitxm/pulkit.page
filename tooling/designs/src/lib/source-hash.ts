import { readFileSync } from "node:fs";
import { join } from "node:path";
import { sha256Hex } from "@pulkit/shared/hash";

const sharedInputs = [
  /^packages\/archive\/src\/(?!.*\.test\.ts$)/,
  /^tooling\/designs\/src\/lib\/capture\.ts$/,
];

export function sourceHash(root: string, version: string, files: readonly string[]): string {
  const prefix = `versions/${version}/`;
  const inputs = files
    .filter(
      (file) =>
        (file.startsWith(prefix) && !file.startsWith(`${prefix}dist/`)) ||
        sharedInputs.some((pattern) => pattern.test(file)),
    )
    .sort();
  const digest = inputs.map((file) => `${file}\0${sha256Hex(readFileSync(join(root, file)))}`);
  return sha256Hex(digest.join("\n"));
}
