import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { buildDemoAssets } from "@pulkit/demos/assets";
import { buildEmbedAssets } from "@pulkit/embeds/bundle";
import { bundleBrowserScripts } from "@pulkit/shared/bundle";
import { logDuration } from "@pulkit/shared/duration";
import { unescapeHtml } from "@pulkit/shared/html";
import { compileTailwind } from "@pulkit/shared/tailwind";
import { directoryPath, readBuilds } from "./builds.ts";
import { type Card, drawCards } from "./cards.ts";
import { crawlerFiles } from "./crawl.ts";
import { activityPath, activitySchema } from "./lib/activity-schema.ts";
import { colourCode } from "./lib/code.ts";
import { usagePath, usageSchema } from "./lib/usage-schema.ts";
import { readLibrary } from "./library.ts";
import { mounts } from "./mounts.ts";
import { aboutPage, notFoundPage } from "./pages/about.ts";
import { aiPage } from "./pages/ai.ts";
import { buildPage } from "./pages/build.ts";
import { buildsPage, directoryPage, isExperiment } from "./pages/builds.ts";
import { eventPage } from "./pages/event.ts";
import { homePage } from "./pages/home.ts";
import { documentPage, eventsPage, experiencePage, jobPage } from "./pages/library.ts";
import { toolsPage } from "./pages/tools.ts";
import { postPage, writingPage } from "./pages/writing.ts";
import { drawPhotos, drawResume } from "./photos.ts";
import { readPosts } from "./posts.ts";
import { readSearch } from "./search.ts";
import { drawTiles, readTiles } from "./tiles.ts";

const root = join(import.meta.dir, "..");
const dist = join(root, process.env.SITE_OUTPUT ?? "dist");
const steps = { assets, libraries, scripts, styles, tiles: pictures, pages, cards };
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
  const names = ["site", "home", "builds", "build", "writing", "letters", "event"];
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
  await drawPhotos(dist);
  await drawResume(dist);
}

function fileOf(path: string): string {
  return `${path.slice(1)}index.html`;
}

async function pages(): Promise<void> {
  const { posts, series } = await readPosts();
  const { experience, events, documents } = await readLibrary();
  const usage = usageSchema.parse(JSON.parse(readFileSync(join(root, usagePath), "utf8")));
  const known = readBuilds();
  const tiles = readTiles(known, posts);
  const builds = known.map((build, index) => ({ ...build, heat: tiles[index]?.heat ?? 0 }));
  const activity = activitySchema.parse(JSON.parse(readFileSync(join(root, activityPath), "utf8")));
  const outputs = new Map<string, string>([
    ["index.html", homePage(builds, posts, activity)],
    ["builds/index.html", buildsPage(builds)],
    [`${directoryPath.slice(1)}index.html`, directoryPage(builds.filter(isExperiment), activity)],
    ["writing/index.html", writingPage(posts, series)],
    ["about/index.html", aboutPage(builds, activity)],
    ["ai/index.html", aiPage(usage, builds)],
    ["exp/index.html", experiencePage(experience)],
    ["events/index.html", eventsPage(events)],
    ["tools/index.html", toolsPage(builds)],
    ["404.html", notFoundPage()],
    ...builds.map((build): [string, string] => [fileOf(build.path), buildPage(build, builds)]),
    ...series.map((entry): [string, string] => [
      fileOf(entry.path),
      writingPage(posts, series, entry),
    ]),
    ...posts.map((post): [string, string] => [fileOf(post.path), postPage(post, posts)]),
    ...experience.map((entry): [string, string] => [fileOf(entry.path), jobPage(entry)]),
    ...events.map((entry): [string, string] => [fileOf(entry.path), eventPage(entry, events)]),
    ...documents.map((entry): [string, string] => [fileOf(entry.path), documentPage(entry)]),
    ["tiles.json", JSON.stringify(tiles)],
    ["activity.json", JSON.stringify({ from: activity.from, days: activity.days })],
    ["search.json", JSON.stringify(readSearch({ builds, posts, experience, events }))],
  ]);
  const paths = [...outputs.keys()]
    .filter((path) => path.endsWith("index.html"))
    .map((path) => `/${path.slice(0, -"index.html".length)}`);
  const library = { builds, posts, experience, events, documents };
  for (const [path, text] of crawlerFiles(paths, library)) {
    outputs.set(path, text);
  }
  for (const [path, text] of outputs) {
    const file = join(dist, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(
      file,
      path.endsWith(".html") ? await colourCode(text.replace(/[ \t]+$/gm, "")) : text,
    );
  }
  process.stdout.write(
    `${[...outputs.keys()].filter((path) => path.endsWith(".html")).length} pages\n`,
  );
}

async function cards(): Promise<void> {
  const { experience } = await readLibrary();
  const images = new Map([
    ...readBuilds().map((build): [string, string] => [build.path, build.image]),
    ...experience.map((entry): [string, string] => [entry.path, entry.priorityImage ?? ""]),
  ]);
  const listed = readFileSync(join(dist, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g);
  const found = [...listed].map(([, address]): Card => {
    const path = new URL(address ?? "").pathname;
    const text = readFileSync(join(dist, fileOf(path)), "utf8");
    const image = images.get(path);
    return {
      path,
      title: unescapeHtml(/<title>([^<]*)/.exec(text)?.[1] ?? ""),
      note: unescapeHtml(/<meta name="description" content="([^"]*)"/.exec(text)?.[1] ?? ""),
      ...(image && { image }),
    };
  });
  await drawCards(found, dist);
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
