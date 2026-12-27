import { join } from "node:path";
import process from "node:process";
import { generationCache } from "@pulkit/engine/src/lib/generation-cache.ts";
import { renderMarkdown } from "@pulkit/engine/src/markdown/markdown-export.ts";
import { readSite } from "@pulkit/engine/src/site/site-inventory.ts";
import { repositoryRoot } from "@pulkit/shared/repository";
import { joinShortSections } from "./lib/flow.ts";
import { cacheFolder, cacheName, type Heading, outline, renderPage } from "./markdown.ts";

const blog = join(repositoryRoot, "apps/blog");

export interface Post {
  path: string;
  original: string;
  title: string;
  description: string;
  date: string;
  minutes: number;
  tags: readonly string[];
  series?: Series;
  headings: readonly Heading[];
  body: string;
  head: string;
  text: string;
}

export interface Series {
  path: string;
  title: string;
  description: string;
}

export function minutes(body: string): number {
  const words = body
    .replace(/```[\s\S]*?```/g, "")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export function blogLinks(body: string): string {
  return body
    .replace(
      / href="https:\/\/pulkit\.blog(\/[^"]*)?"/g,
      (_, route = "") => ` href="/writing${route === "/" ? "" : route}"`,
    )
    .replaceAll(' href="https://pulkit.page/', ' href="/');
}

function localLinks(body: string, routes: ReadonlySet<string>): string {
  return blogLinks(
    body.replace(/ href="(\/[^"#]*)(#[^"]*)?"/g, (whole, route: string, hash = "") =>
      routes.has(route) ? ` href="/writing${route === "/" ? "" : route}${hash}"` : whole,
    ),
  );
}

export async function readPosts(): Promise<{ posts: Post[]; series: Series[] }> {
  const start = process.cwd();
  process.chdir(blog);
  try {
    const inventory = await readSite("https://pulkit.page/writing");
    const cache = generationCache(cacheFolder, `${cacheName}-posts`);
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
      const rendered = await renderPage(page, inventory, cache);
      const body = joinShortSections(localLinks(rendered.body, routes));
      const group = series.find((entry) => `/writing${page.route}`.startsWith(`${entry.path}/`));
      posts.push({
        path: `/writing${page.route}`,
        original: `https://pulkit.blog${page.route}`,
        title: page.metadata.title,
        description: page.metadata.description ?? "",
        date: page.metadata.date,
        minutes: minutes(page.body),
        tags: page.metadata.tags ?? [],
        ...(group && { series: group }),
        headings: outline(body),
        body,
        head: rendered.head,
        text: renderMarkdown(page, inventory.pages, inventory.site),
      });
    }
    cache.save();
    posts.sort((left, right) => right.date.localeCompare(left.date));
    return { posts, series };
  } finally {
    process.chdir(start);
  }
}
