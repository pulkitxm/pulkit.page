import { join } from "node:path";
import { createPageAssets } from "@pulkit/embeds";
import {
  type generationCache,
  generationVersion,
} from "@pulkit/engine/src/lib/generation-cache.ts";
import { createMarkdown } from "@pulkit/engine/src/render/markdown-renderer.ts";
import type { Page, SiteInventory } from "@pulkit/engine/src/types.ts";
import { repositoryRoot } from "@pulkit/shared/repository";
import { z } from "zod";

const demoTags =
  '<link rel="stylesheet" href="/assets/demos/document.css" /><script type="module" src="/assets/demos/index.js"></script>';

export const cacheFolder = join(repositoryRoot, "apps/worlds/dist");
export const cacheName = `worlds-${generationVersion()}`;
type Cache = ReturnType<typeof generationCache>;

export interface Heading {
  id: string;
  text: string;
  level: number;
  group: string;
}

interface Rendered {
  body: string;
  head: string;
}

const renderedSchema = z.object({ body: z.string(), head: z.string() });

export function outline(body: string): Heading[] {
  let group = "";
  return [...body.matchAll(/<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)].map(
    ([, level, id = "", text = ""]) => {
      group = level === "2" ? id : group;
      return { id, text: text.replace(/<[^>]+>/g, ""), level: Number(level), group };
    },
  );
}

function tidy(markup: string): string {
  return markup
    .replace(/<(img|br|hr|link|input|source|col|wbr)\b([^>]*?)\s*\/?>/g, "<$1$2 />")
    .replace(/<p[^>]*>(<div[^>]* data-video-frame>[\s\S]*?<\/div>)<\/p>/g, "$1");
}

async function render(page: Page, { pages, site }: SiteInventory): Promise<Rendered> {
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
  return {
    body: tidy(body),
    head: tidy(assets.tags() + (page.body.includes(":::demo ") ? demoTags : "")),
  };
}

export async function renderPage(
  page: Page,
  inventory: SiteInventory,
  cache: Cache,
): Promise<Rendered> {
  const text = await cache.getAsync(
    "page",
    [page.route, page.body, inventory.site.guestbook],
    async () => JSON.stringify(await render(page, inventory)),
  );
  return renderedSchema.parse(JSON.parse(text));
}
