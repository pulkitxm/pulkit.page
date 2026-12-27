import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { buildDemoAssets } from "@pulkit/demos/assets";
import { buildEmbedAssets } from "@pulkit/embeds/bundle";
import { bundleBrowserScripts } from "@pulkit/shared/bundle";
import { logDuration } from "@pulkit/shared/duration";
import { compileTailwind } from "@pulkit/shared/tailwind";
import { readBuilds } from "./builds.ts";
import { mounts } from "./mounts.ts";
import { aboutPage, notFoundPage } from "./pages/about.ts";
import { buildPage } from "./pages/build.ts";
import { buildsPage } from "./pages/builds.ts";
import { homePage } from "./pages/home.ts";
import { postPage, writingPage } from "./pages/writing.ts";
import { readPosts } from "./posts.ts";
import { drawTiles, readTiles } from "./tiles.ts";

const root = join(import.meta.dir, "..");
const dist = join(root, "dist");
const steps = { assets, libraries, scripts, styles, tiles: pictures, pages };
type Step = keyof typeof steps;

function assets(): void {
  for (const { path, source } of mounts) {
    cpSync(source, join(dist, path), {
      recursive: true,
      filter: (file) => !file.endsWith("provenance.json"),
    });
  }
}

async function libraries(): Promise<void> {
  await buildEmbedAssets(join(dist, "assets"));
  await buildDemoAssets(join(dist, "assets/demos"));
}

async function scripts(): Promise<void> {
  const names = ["site", "home", "builds", "build", "writing", "about"];
  await bundleBrowserScripts({
    entrypoints: names.map((name) => join(root, `scripts/${name}.ts`)),
    outdir: join(dist, "scripts"),
    minify: true,
    label: "site scripts",
  });
}

function styles(): void {
  for (const name of ["styles.css", "writing.css"]) {
    compileTailwind({ input: join(root, name), output: join(dist, name), minify: true });
  }
}

async function pictures(): Promise<void> {
  await drawTiles(readBuilds(), dist);
}

async function pages(): Promise<void> {
  const builds = readBuilds();
  const { posts, series } = await readPosts();
  const tiles = readTiles(builds, posts, dist);
  const colors = tiles.map((tile) => tile.color);
  const outputs = new Map<string, string>([
    ["index.html", homePage(builds, posts)],
    ["builds/index.html", buildsPage(builds, colors)],
    ["writing/index.html", writingPage(posts, series)],
    ["about/index.html", aboutPage()],
    ["404.html", notFoundPage()],
    ...builds.map((build): [string, string] => [
      `builds/${build.slug}/index.html`,
      buildPage(build, builds, colors),
    ]),
    ...series.map((entry): [string, string] => [
      `${entry.path.slice(1)}index.html`,
      writingPage(posts, series, entry),
    ]),
    ...posts.map((post): [string, string] => [
      `${post.path.slice(1)}index.html`,
      postPage(post, posts),
    ]),
    ["tiles.json", JSON.stringify(tiles)],
    [
      "search.json",
      JSON.stringify([
        ...builds.map((build) => ({
          title: build.title,
          note: build.tagline,
          kind: build.type,
          href: `/builds/${build.slug}/`,
          words: build.stack.join(" "),
        })),
        ...posts.map((post) => ({
          title: post.title,
          note: post.description,
          kind: "Post",
          href: post.path,
          words: post.tags.join(" "),
        })),
      ]),
    ],
  ]);
  for (const [path, text] of outputs) {
    const file = join(dist, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text.replace(/[ \t]+$/gm, ""));
  }
  process.stdout.write(`${outputs.size - 2} pages\n`);
}

const startedAt = performance.now();
const chosen = process.argv.slice(2).filter((name): name is Step => name in steps);
if (chosen.length === 0) {
  rmSync(dist, { recursive: true, force: true });
}
for (const name of chosen.length > 0 ? chosen : (Object.keys(steps) as Step[])) {
  await steps[name]();
}
logDuration(`Built ${chosen.length > 0 ? chosen.join(", ") : "everything"}`, startedAt);
