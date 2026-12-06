import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { sourceHash } from "./source-hash.ts";

test("a version's hash covers its own sources, the builder and the capture settings only", () => {
  const root = mkdtempSync(join(tmpdir(), "design-hash-"));
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  };
  try {
    const files = [
      "versions/v1/pages/index.html",
      "versions/v2/pages/index.html",
      "packages/archive/src/lib/build.ts",
      "packages/archive/src/lib/pages.test.ts",
      "tooling/designs/src/lib/capture.ts",
      "apps/page/content/about.md",
    ];
    for (const file of files) {
      write(file, "one\n");
    }
    const first = sourceHash(root, "v1", files);
    write("versions/v2/pages/index.html", "two\n");
    write("packages/archive/src/lib/pages.test.ts", "two\n");
    write("apps/page/content/about.md", "two\n");
    expect(sourceHash(root, "v1", files)).toBe(first);
    write("versions/v1/pages/index.html", "two\n");
    const second = sourceHash(root, "v1", files);
    expect(second).not.toBe(first);
    write("packages/archive/src/lib/build.ts", "two\n");
    expect(sourceHash(root, "v1", files)).not.toBe(second);
    write("tooling/designs/src/lib/capture.ts", "two\n");
    expect(sourceHash(root, "v1", [...files, "versions/v1/dist/index.html"])).not.toBe(second);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
