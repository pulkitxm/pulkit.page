import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { launchBrowser } from "@pulkit/archive/browser";
import sharp from "sharp";
import { readBuilds } from "./builds.ts";

const root = join(import.meta.dir, "..");
const size = { width: 1280, height: 800 };
const plainest = 0.6;
const smallest = 3;
const asked = process.argv.slice(2);

async function difference(before: Buffer, after: Buffer): Promise<number> {
  const read = (picture: Buffer) =>
    sharp(picture).resize(64, 40, { fit: "fill" }).greyscale().raw().toBuffer();
  const [left, right] = await Promise.all([read(before), read(after)]);
  return left.reduce((sum, value, at) => sum + Math.abs(value - (right[at] ?? 0)), 0) / left.length;
}

const browser = await launchBrowser();
const context = await browser.newContext({ viewport: size, colorScheme: "dark" });
const problems: string[] = [];

async function capture(slug: string, address: string): Promise<string> {
  const page = await context.newPage();
  try {
    const response = await page.goto(address, { waitUntil: "load", timeout: 30_000 });
    if (!response?.ok()) {
      return `kept, replied ${response?.status()}`;
    }
    await page.waitForTimeout(3500);
    const shot = await page.screenshot({ type: "png" });
    const { entropy } = await sharp(shot).stats();
    if (entropy < plainest) {
      return "kept, the new picture is blank";
    }
    const file = join(root, `assets/builds/${slug}.webp`);
    if (existsSync(file) && (await difference(readFileSync(file), shot)) < smallest) {
      return "unchanged";
    }
    writeFileSync(file, await sharp(shot).webp({ quality: 84 }).toBuffer());
    return "updated";
  } catch (error) {
    problems.push(slug);
    return `kept, ${error instanceof Error ? (error.message.split("\n")[0] ?? "") : "failed"}`;
  } finally {
    await page.close();
  }
}

const sites = readBuilds().filter(
  (build) => build.refreshed && build.live && (asked.length === 0 || asked.includes(build.slug)),
);
for (const { slug, live = "" } of sites) {
  process.stdout.write(`${slug}: ${await capture(slug, live)}\n`);
}
await browser.close();
process.exitCode = problems.length === sites.length && sites.length > 0 ? 1 : 0;
