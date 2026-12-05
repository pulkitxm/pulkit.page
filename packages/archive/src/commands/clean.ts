import { rmSync } from "node:fs";

for (const directory of ["dist", ".turbo"]) {
  rmSync(directory, { recursive: true, force: true });
}
console.log("Removed dist and caches");
