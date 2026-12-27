import { copyFileSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { optimizeMedia } from "@pulkit/checks/media";
import { repositoryRoot } from "@pulkit/shared/repository";
import sharp from "sharp";
import type { Studio } from "./render.ts";
import type { Drawings, Motion } from "./sketch.ts";

const animatedWidth = 1280;

export function outputPath(post: string, name: string): string {
  return join("apps/blog/assets/content/blogs", post, `${name}.webp`);
}

async function animate(
  studio: Studio,
  motion: Motion,
): Promise<{ image: Buffer; problems: string[] }> {
  const frames: Buffer[] = [];
  const problems = new Set<string>();
  for (let index = 0; index < motion.frames; index += 1) {
    const frame = await studio.render((sketch) => motion.draw(sketch, index / motion.frames));
    frames.push(await sharp(frame.png).resize({ width: animatedWidth }).png().toBuffer());
    for (const problem of frame.problems) {
      problems.add(problem);
    }
  }
  const image = await sharp(frames, { join: { animated: true } })
    .webp({ lossless: true, effort: 6, loop: 0, delay: frames.map(() => motion.delay) })
    .toBuffer();
  return { image, problems: [...problems] };
}

export async function publish(
  studio: Studio,
  post: string,
  name: string,
  drawing: Drawings[string],
): Promise<{ bytes: number; problems: string[] }> {
  const directory = mkdtempSync(join(tmpdir(), "diagram-"));
  try {
    const moving = typeof drawing !== "function";
    const { image, problems } = moving
      ? await animate(studio, drawing)
      : await studio
          .render(drawing)
          .then((still) => ({ image: still.png, problems: still.problems }));
    if (problems.length > 0) {
      return { bytes: 0, problems };
    }
    const source = join(directory, moving ? "drawing.webp" : "drawing.png");
    writeFileSync(source, image);
    const optimized = await optimizeMedia(source, "webp");
    copyFileSync(optimized, join(repositoryRoot, outputPath(post, name)));
    return { bytes: statSync(optimized).size, problems };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
