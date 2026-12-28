import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { buildDemoAssets } from "@pulkit/demos/assets";
import { buildEmbedAssets } from "@pulkit/embeds/bundle";
import { longDate } from "@pulkit/engine/src/render/html.ts";
import { resolveAnalytics } from "@pulkit/engine/src/site/analytics.ts";
import profile from "@pulkit/profile";
import { bundleBrowserScripts } from "@pulkit/shared/bundle";
import { logDuration } from "@pulkit/shared/duration";
import { unescapeHtml } from "@pulkit/shared/html";
import { forwardingFile, forwardingPage, pageFile, pageRoute } from "@pulkit/shared/page-routes";
import { repositoryRoot } from "@pulkit/shared/repository";
import { compileTailwind } from "@pulkit/shared/tailwind";
import { bundleAnalyticsScript } from "@pulkit/theme/analytics";
import { moveBlog } from "./blog.ts";
import { directoryPath, isExperiment, readBuilds } from "./builds.ts";
import { type Card, drawCards } from "./cards.ts";
import { crawlerFiles } from "./crawl.ts";
import { activityPath, activitySchema } from "./lib/activity-schema.ts";
import { colourCode } from "./lib/code.ts";
import { origin } from "./lib/origin.ts";
import { usagePath, usageSchema } from "./lib/usage-schema.ts";
import { readLibrary } from "./library.ts";
import { mounts } from "./mounts.ts";
import { aboutPage, notFoundPage } from "./pages/about.ts";
import { aiPage } from "./pages/ai.ts";
import { buildPage } from "./pages/build.ts";
import { buildsPage, directoryPage } from "./pages/builds.ts";
import { eventPage } from "./pages/event.ts";
import { homePage } from "./pages/home.ts";
import { documentPage, eventsPage, experiencePage, jobPage } from "./pages/library.ts";
import { toolsPage } from "./pages/tools.ts";
import { postPage, writingPage } from "./pages/writing.ts";
import { drawBanners, drawPhotos, drawResume } from "./photos.ts";
import { readPosts } from "./posts.ts";
import { readSearch } from "./search.ts";
import { drawTiles, readTiles } from "./tiles.ts";

const root = join(import.meta.dir, "..");
const dist = join(root, process.env.SITE_OUTPUT ?? "dist");
const steps = { assets, libraries, scripts, styles, tiles: pictures, pages, cards, blog };
type Step = keyof typeof steps;

function assets(): void {
  for (const { path, source } of mounts) {
    cpSync(source, join(dist, path), {
      recursive: true,
      filter: (file) => !file.endsWith("provenance.json"),
    });
  }
  copyFileSync(join(repositoryRoot, "apps/page/CNAME"), join(dist, "CNAME"));
}

async function libraries(): Promise<void> {
  await buildEmbedAssets(join(dist, "assets"));
  await buildDemoAssets(join(dist, "assets/demos"));
}

async function scripts(): Promise<void> {
  const names = ["site", "home", "builds", "build", "job", "writing", "letters"];
  await bundleBrowserScripts({
    entrypoints: names.map((name) => join(root, `scripts/${name}.ts`)),
    outdir: join(dist, "scripts"),
    minify: true,
    label: "site scripts",
  });
  if (resolveAnalytics()) {
    await bundleAnalyticsScript(join(dist, "assets"));
  }
}

function styles(): void {
  for (const name of ["styles.css", "writing.css"]) {
    compileTailwind({ input: join(root, name), output: join(dist, name), minify: true });
  }
}

async function pictures(): Promise<void> {
  await drawTiles(readBuilds(), dist);
  await drawPhotos(dist);
  const { experience, events } = await readLibrary();
  await drawBanners(
    [...experience, ...events].flatMap(({ banner }) => banner ?? []),
    dist,
  );
  await drawResume(dist);
}

const versions = new Map<string, string>();

function versionOf(path: string): string {
  const known = versions.get(path) ?? Bun.hash(readFileSync(join(dist, path))).toString(36);
  versions.set(path, known);
  return known;
}

const parts = new Map<string, readonly string[]>();

function partsOf(path: string): readonly string[] {
  const known = parts.get(path);
  if (known) {
    return known;
  }
  const code = readFileSync(join(dist, path), "utf8");
  const direct = [...code.matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g)].map(
    ([, name]) => `/scripts/${name}`,
  );
  const all = [...new Set(direct.flatMap((part) => [part, ...partsOf(part)]))];
  parts.set(path, all);
  return all;
}

function withParts(page: string): string {
  const entries = [...page.matchAll(/<script type="module" src="(\/scripts\/[a-z]+\.js)">/g)];
  const links = [...new Set(entries.flatMap(([, path = ""]) => partsOf(path)))].map(
    (part) => `<link rel="modulepreload" href="${part}" />`,
  );
  return page.replace('<link rel="stylesheet" href="/styles.css" />', (sheet) =>
    [sheet, ...links].join("\n    "),
  );
}

function withVersions(page: string): string {
  return withParts(page).replace(
    /[=]"(\/(?:styles|writing)\.css|\/scripts\/[a-z]+\.js)"/g,
    (_, path: string) => `="${path}?v=${versionOf(path)}"`,
  );
}

function fileOf(path: string): string {
  return path.endsWith(".html") ? path.slice(1) : pageFile(path);
}

async function pages(): Promise<void> {
  const { posts, series } = await readPosts();
  const { experience, events, documents, about } = await readLibrary();
  const usage = usageSchema.parse(JSON.parse(readFileSync(join(root, usagePath), "utf8")));
  const known = readBuilds();
  const tiles = readTiles(known, posts);
  const builds = known.map((build, index) => ({ ...build, heat: tiles[index]?.heat ?? 0 }));
  const activity = activitySchema.parse(JSON.parse(readFileSync(join(root, activityPath), "utf8")));
  const outputs = new Map<string, string>([
    ["index.html", homePage(builds, posts, activity)],
    ["projects.html", buildsPage(builds)],
    [pageFile(directoryPath), directoryPage(builds.filter(isExperiment), activity)],
    ["writing.html", writingPage(posts, series)],
    ["about.html", aboutPage(builds, activity)],
    ["ai.html", aiPage(usage, builds)],
    ["exp.html", experiencePage(experience)],
    ["events.html", eventsPage(events)],
    ["tools.html", toolsPage(builds)],
    ["404.html", notFoundPage()],
    ...builds.map((build): [string, string] => [fileOf(build.path), buildPage(build, builds)]),
    ...series.map((entry): [string, string] => [
      fileOf(entry.path),
      writingPage(posts, series, entry),
    ]),
    ...posts.map((post): [string, string] => [fileOf(post.path), postPage(post, posts)]),
    ...experience.map((entry): [string, string] => [
      fileOf(entry.path),
      jobPage(entry, experience),
    ]),
    ...events.map((entry): [string, string] => [fileOf(entry.path), eventPage(entry, events)]),
    ...documents.map((entry): [string, string] => [fileOf(entry.path), documentPage(entry)]),
    ["tiles.json", JSON.stringify(tiles)],
    ["activity.json", JSON.stringify({ from: activity.from, days: activity.days })],
  ]);
  outputs.set(
    "search.json",
    JSON.stringify(readSearch({ builds, posts, series, experience, events }, outputs)),
  );
  const paths = [...outputs.keys()]
    .filter((path) => path.endsWith(".html") && path !== "404.html")
    .map(pageRoute);
  const library = { builds, posts, experience, events, documents, about };
  for (const [path, text] of crawlerFiles(paths, library)) {
    outputs.set(path, text);
  }
  for (const path of paths.filter((entry) => entry !== "/")) {
    outputs.set(forwardingFile(path), forwardingPage(path, origin));
  }
  for (const [path, text] of outputs) {
    const file = join(dist, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(
      file,
      path.endsWith(".html") ? withVersions(await colourCode(text.replace(/[ \t]+$/gm, ""))) : text,
    );
  }
  process.stdout.write(
    `${[...outputs.keys()].filter((path) => path.endsWith(".html")).length} pages\n`,
  );
}

async function cards(): Promise<void> {
  const { experience, events } = await readLibrary();
  const { posts, series } = await readPosts();
  const times = new Map([
    ...[...posts, ...events].map(({ path, date }): [string, string] => [path, longDate(date)]),
    ...experience.map(({ path, period }): [string, string] => [path, period ?? ""]),
  ]);
  const listed = readFileSync(join(dist, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g);
  const paths = [
    ...[...listed].map(([, address]) => new URL(address ?? "").pathname),
    "/writing",
    ...[...series, ...posts].map(({ path }) => path),
  ];
  const found = [...paths, "/404.html"].map((path): Card => {
    const text = readFileSync(join(dist, fileOf(path)), "utf8");
    const heading = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(text)?.[1] ?? "";
    const description = /<meta name="description" content="([^"]*)"/.exec(text)?.[1] ?? "";
    return {
      path,
      title: unescapeHtml(heading.replace(/<[^>]+>/g, "")).trim(),
      note: times.get(path) || (path === "/" ? profile.role : unescapeHtml(description)),
    };
  });
  await drawCards(found, dist);
}

async function blog(): Promise<void> {
  moveBlog(dist, join(root, "blog/dist"), (await readPosts()).posts);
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
