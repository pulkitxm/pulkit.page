import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { repositoryRoot } from "@pulkit/shared/repository";
import sharp from "sharp";
import { outputPath } from "../lib/output.ts";
import { canvas } from "../lib/theme.ts";
import { posts } from "./index.ts";

const content = join(repositoryRoot, "apps/blog/content");
const articles = readdirSync(content, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".md"))
  .map((file) => readFileSync(join(content, file), "utf8"))
  .join("\n");
const ratios = canvas.shortHeights.map((height) => canvas.width / height);

for (const [post, drawings] of Object.entries(posts)) {
  describe(post, () => {
    for (const name of Object.keys(drawings)) {
      test(`${name} is rendered and used`, async () => {
        const file = outputPath(post, name);
        const { format, width, pageHeight, height } = await sharp(
          join(repositoryRoot, file),
        ).metadata();
        expect(format).toBe("webp");
        const ratio = width / (pageHeight ?? height);
        expect(ratios.some((expected) => Math.abs(expected - ratio) < 0.01)).toBe(true);
        expect(articles).toContain(file.replace("apps/blog", ""));
      });
    }
  });
}
