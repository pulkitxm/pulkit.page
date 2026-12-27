import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { generationCache } from "@pulkit/engine/src/lib/generation-cache.ts";
import { loadLayouts } from "@pulkit/engine/src/render/layouts.ts";
import { readGuestbook } from "@pulkit/engine/src/site/guestbook.ts";
import { readPage } from "@pulkit/engine/src/site/read-page.ts";
import type { Page, PageMetadata, SiteInventory } from "@pulkit/engine/src/types.ts";
import { repositoryRoot } from "@pulkit/shared/repository";
import { joinShortSections } from "./lib/flow.ts";
import { cacheFolder, cacheName, renderPage } from "./markdown.ts";
import { type Photo, readClips, readPhotos } from "./photos.ts";
import { blogLinks } from "./posts.ts";

const folder = join(repositoryRoot, "apps/page");
const documents = ["work-with-me", "gears", "designs", "resume", "contact", "guestbook"];
const papers = /^:::embed (?:document-viewer|document-tabs|stat-row)\n[\s\S]*?\n:::\n?/gm;
const galleries = /^:::gallery\n[\s\S]*?\n:::\n?/gm;
const emptySections = /^##+ .+\n+(?=\n*$(?![\s\S])|## )/gm;

export interface Entry extends PageMetadata {
  path: string;
  description: string;
  date: string;
  body: string;
  head: string;
  text: string;
  photos: readonly Photo[];
  clips: readonly string[];
  described: boolean;
  banner?: string;
}

function namesIn(name: string): string[] {
  return readdirSync(join(folder, "content", name))
    .filter((file) => file.endsWith(".md") && file !== "index.md")
    .map((file) => `${name}/${file.slice(0, -3)}`);
}

function readSource(name: string): Page {
  const text = readFileSync(join(folder, `content/${name}.md`), "utf8");
  const page = readPage(text);
  const lead = `](${page.metadata.priorityImage})`;
  const shown = name.startsWith("events/") ? page.body.replace(galleries, "") : page.body;
  const body = shown
    .replace(papers, "")
    .replace(emptySections, "")
    .split("\n")
    .filter((line) => !(line.startsWith("![") && line.endsWith(lead)))
    .join("\n");
  return { ...page, body, text, source: `content/${name}.md`, route: `/${name}/`, index: false };
}

function markdownText(page: Page): string {
  return `# ${page.metadata.title}\n\n${page.body.replace(/^:::.*$[\s\S]*?^:::$\n?/gm, "").trim()}\n`;
}

function summary(page: Page): string {
  if (page.metadata.description) {
    return page.metadata.description;
  }
  const line = page.body
    .split("\n\n")
    .find((part) => /^[A-Z[]/.test(part.trim()))
    ?.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ");
  return line ?? `Photos from ${page.metadata.title}.`;
}

export async function readLibrary() {
  const start = process.cwd();
  process.chdir(folder);
  try {
    const pages = [...documents, ...namesIn("exp"), ...namesIn("events")].map(readSource);
    const inventory: SiteInventory = {
      pages,
      layouts: loadLayouts(),
      site: { url: "https://pulkit.page", author: "Pulkit", guestbook: readGuestbook() },
    };
    const cache = generationCache(cacheFolder, `${cacheName}-library`);
    const entries: Entry[] = [];
    for (const page of pages) {
      const { body, head } = await renderPage(page, inventory, cache);
      const photos = page.route.startsWith("/events/")
        ? await readPhotos(page.text, page.metadata.cover)
        : [];
      const wide = photos.find(({ width, height }) => width >= height) ?? photos[0];
      entries.push({
        ...page.metadata,
        path: page.route,
        description: summary(page),
        described: Boolean(page.metadata.description),
        date: page.metadata.date ?? "",
        body: joinShortSections(blogLinks(body)),
        head,
        clips: page.route.startsWith("/events/") ? readClips(page.text) : [],
        photos,
        banner: wide?.path ?? page.metadata.priorityImage,
        text: markdownText(page),
      });
    }
    cache.save();
    const under = (path: string) =>
      entries
        .filter((entry) => entry.path.startsWith(path))
        .sort((left, right) => right.date.localeCompare(left.date));
    return {
      experience: under("/exp/"),
      events: under("/events/"),
      documents: entries.filter((entry) => documents.some((name) => entry.path === `/${name}/`)),
      about: markdownText(readSource("about")),
    };
  } finally {
    process.chdir(start);
  }
}
