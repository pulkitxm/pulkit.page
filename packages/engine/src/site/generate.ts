import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { timed, timedAsync } from "@pulkit/shared/duration";
import { forwardingFile, forwardingPage, pageFile } from "@pulkit/shared/page-routes";
import { buildProjectSources } from "@pulkit/shared/project-source-build";
import { repositoryRoot } from "@pulkit/shared/repository";
import {
  type GenerationCache,
  generationCache,
  generationVersion,
} from "../lib/generation-cache.ts";
import { markdownOutputs } from "../markdown/markdown-export.ts";
import { analyticsScript } from "../render/layouts.ts";
import { renderDependencies } from "../render/render-dependencies.ts";
import { renderPage } from "../render/render-page.ts";
import { crawlerOutputs } from "../seo/crawler-outputs.ts";
import { cardOutputs } from "../seo/og-images.ts";
import { isNotFound } from "../seo/routes.ts";
import type { Page, SiteInventory } from "../types.ts";
import { directoryOutputs } from "./experiment-gallery.ts";
import { readSite } from "./site-inventory.ts";

export function renderSitePage(
  page: Page,
  { pages, layouts, site }: SiteInventory,
  cache: GenerationCache,
  onAccess?: Parameters<GenerationCache["getAsync"]>[3],
): Promise<string> {
  return cache.getAsync(
    "html",
    [
      page.route,
      page.text,
      [...layouts],
      site,
      analyticsScript(),
      renderDependencies(page, pages, site),
    ],
    () => renderPage(page.text, { layouts, site, pages, route: page.route, cache }),
    onAccess,
  );
}

export async function generateSite(outputDirectory: string, origin: string): Promise<Page[]> {
  const { cache, inventory } = await timedAsync("Discovered source pages", async () => ({
    cache: generationCache(outputDirectory, generationVersion()),
    inventory: await readSite(origin),
  }));
  const { pages, site } = inventory;
  const outputs = await timedAsync<Map<string, string | Buffer>>(
    () => `Rendered ${pages.length} pages`,
    async () => {
      const rendered = new Map<string, string | Buffer>();
      for (const page of pages) {
        const html = await renderSitePage(page, inventory, cache);
        rendered.set(pageFile(page.route), html);
        if (page.route !== "/" && !isNotFound(page.route)) {
          rendered.set(forwardingFile(page.route), forwardingPage(page.route, site.url));
        }
      }
      return rendered;
    },
  );
  timed("Rendered generated assets", () => {
    for (const generated of [
      cardOutputs(pages, site, cache),
      crawlerOutputs(pages, site),
      markdownOutputs(pages, site),
      directoryOutputs(pages, site),
    ]) {
      for (const [path, bytes] of generated) {
        outputs.set(path, bytes);
      }
    }
  });
  timed(
    () => `Wrote ${outputs.size} files`,
    () => {
      for (const [path, contents] of outputs) {
        const file = join(outputDirectory, path);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, contents);
      }
      cache.save();
    },
  );
  if (site.directory) {
    await timedAsync("Exported approved project source", () =>
      buildProjectSources(repositoryRoot, outputDirectory),
    );
  }
  console.log(`Computed ${JSON.stringify(cache.counts)}`);
  return pages;
}
