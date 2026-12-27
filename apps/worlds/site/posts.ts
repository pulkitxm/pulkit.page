import { join } from "node:path";
import process from "node:process";
import { createPageAssets } from "@pulkit/embeds";
import { generationCache, generationVersion } from "@pulkit/engine/src/lib/generation-cache.ts";
import { createMarkdown } from "@pulkit/engine/src/render/markdown-renderer.ts";
import { readSite } from "@pulkit/engine/src/site/site-inventory.ts";
import type { Page, SiteInventory } from "@pulkit/engine/src/types.ts";
import { repositoryRoot } from "@pulkit/shared/repository";

const blog = join(repositoryRoot, "apps/blog");
const demoTags =
  '<link rel="stylesheet" href="/assets/demos/document.css" /><script type="module" src="/assets/demos/index.js"></script>';

export interface Post {
  path: string;
  title: string;
  description: string;
  date: string;
  minutes: number;
  tags: readonly string[];
  series?: Series;
  headings: readonly { id: string; text: string }[];
  body: string;
  head: string;
}

export interface Series {
  path: string;
  title: string;
  description: string;
}

function minutes(body: string): number {
  const words = body
    .replace(/```[\s\S]*?```/g, "")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

function localLinks(body: string, routes: ReadonlySet<string>): string {
  return body
    .replace(/ href="(\/[^"#]*)(#[^"]*)?"/g, (whole, route: string, hash = "") =>
      routes.has(route) ? ` href="/writing${route === "/" ? "/" : route}${hash}"` : whole,
    )
    .replace(
      / href="https:\/\/pulkit\.blog(\/[^"#]*)?(#[^"]*)?"/g,
      (whole, route = "/", hash = "") =>
        routes.has(route) ? ` href="/writing${route}${hash}"` : whole,
    );
}

async function renderBody(page: Page, { pages, site }: SiteInventory) {
  const assets = createPageAssets();
  const markdown = createMarkdown({
    assets,
    cache: undefined,
    pages,
    route: page.route,
    site,
    ...(page.metadata.priorityImage && { priorityImage: page.metadata.priorityImage }),
  });
  const body = await markdown.parse(page.body);
  return { body, head: assets.tags() + (page.body.includes(":::demo ") ? demoTags : "") };
}

function tidy(markup: string): string {
  return markup
    .replace(/<(img|br|hr|link|input|source|col|wbr)\b([^>]*?)\s*\/?>/g, "<$1$2 />")
    .replace(/<p[^>]*>(<div[^>]* data-video-frame>[\s\S]*?<\/div>)<\/p>/g, "$1");
}

export async function readPosts(): Promise<{ posts: Post[]; series: Series[] }> {
  const start = process.cwd();
  process.chdir(blog);
  try {
    const inventory = await readSite("https://pulkit.page");
    const cache = generationCache(
      join(repositoryRoot, "apps/worlds/dist"),
      `worlds-${generationVersion()}`,
    );
    const routes = new Set(inventory.pages.map((page) => page.route));
    const series = inventory.pages
      .filter((page) => page.index)
      .map((page) => ({
        path: `/writing${page.route}`,
        title: page.metadata.title,
        description: page.metadata.description ?? "",
      }));
    const posts: Post[] = [];
    for (const page of inventory.pages) {
      if (!page.metadata.date || page.index) {
        continue;
      }
      const rendered: Awaited<ReturnType<typeof renderBody>> = JSON.parse(
        await cache.getAsync("writing", [page.route, page.text], async () =>
          JSON.stringify(await renderBody(page, inventory)),
        ),
      );
      const body = tidy(localLinks(rendered.body, routes));
      const group = series.find((entry) => `/writing${page.route}`.startsWith(entry.path));
      posts.push({
        path: `/writing${page.route}`,
        title: page.metadata.title,
        description: page.metadata.description ?? "",
        date: page.metadata.date,
        minutes: minutes(page.body),
        tags: page.metadata.tags ?? [],
        ...(group && { series: group }),
        headings: [...body.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)].map(
          ([, id = "", text = ""]) => ({ id, text: text.replace(/<[^>]+>/g, "") }),
        ),
        body,
        head: tidy(rendered.head),
      });
    }
    cache.save();
    posts.sort((left, right) => right.date.localeCompare(left.date));
    return { posts, series };
  } finally {
    process.chdir(start);
  }
}
