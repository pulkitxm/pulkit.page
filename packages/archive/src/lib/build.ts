import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import { bundleBrowserScripts } from "@pulkit/shared/bundle";
import { forwardingFile, forwardingPage } from "@pulkit/shared/page-routes";
import { compileTailwind } from "@pulkit/shared/tailwind";
import { discoverPages, notFoundSource, renderPage } from "./pages.ts";

interface BuildOptions {
  root: string;
  minify: boolean;
  production: boolean;
}

interface ArchiveSettings {
  assets?: Record<string, string>;
  omit?: string[];
}

function scriptEntries(root: string): string[] {
  const directory = join(root, "scripts");
  if (!existsSync(directory)) {
    return [];
  }
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) => join(directory, entry.name))
    .sort();
}

function archiveSettings(root: string): ArchiveSettings {
  const manifest: { archive?: ArchiveSettings } = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"),
  );
  return manifest.archive ?? {};
}

function sharedAssets(
  root: string,
  assets: Readonly<Record<string, string>> = {},
): [string, string][] {
  return Object.entries(assets).map(([target, source]) => {
    if (!/^[a-z0-9-]+$/.test(target)) {
      throw new Error(`${root}: shared asset folder ${target} must be one kebab-case name`);
    }
    const directory = resolve(root, source);
    if (!existsSync(directory)) {
      throw new Error(`${root}: shared asset source ${source} does not exist`);
    }
    return [target, directory];
  });
}

function siteOrigin(root: string): string {
  const file = join(root, "CNAME");
  return (
    process.env.SITE_URL ?? (existsSync(file) ? `https://${readFileSync(file, "utf8").trim()}` : "")
  );
}

export async function buildSite({ root, minify, production }: BuildOptions): Promise<number> {
  const dist = join(root, "dist");
  rmSync(dist, { recursive: true, force: true });
  const pages = discoverPages(root);
  const origin = siteOrigin(root);
  const rendered = pages.map((page) => ({ page, html: renderPage(root, page) }));
  for (const { page, html } of rendered) {
    const output = join(dist, page.output);
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, html);
    if (page.route !== "/" && page.source !== notFoundSource) {
      const forwarding = join(dist, forwardingFile(page.route));
      mkdirSync(dirname(forwarding), { recursive: true });
      writeFileSync(forwarding, forwardingPage(page.route, origin));
    }
  }
  if (existsSync(join(root, "assets"))) {
    cpSync(join(root, "assets"), join(dist, "assets"), { recursive: true });
  }
  const settings = archiveSettings(root);
  for (const [target, directory] of sharedAssets(root, settings.assets)) {
    const output = join(dist, "assets", target);
    if (existsSync(output)) {
      throw new Error(`${root}: shared asset folder ${target} collides with assets/${target}`);
    }
    cpSync(directory, output, { recursive: true });
  }
  for (const file of settings.omit ?? []) {
    rmSync(join(dist, "assets", file));
  }
  compileTailwind({
    input: join(root, "styles.css"),
    output: join(dist, "styles.css"),
    minify,
  });
  const entrypoints = scriptEntries(root);
  if (entrypoints.length > 0) {
    await bundleBrowserScripts({
      entrypoints,
      outdir: join(dist, "scripts"),
      minify,
      label: `${root} scripts`,
    });
  }
  if (production && !process.env.SITE_URL && existsSync(join(root, "CNAME"))) {
    cpSync(join(root, "CNAME"), join(dist, "CNAME"));
  }
  writeFileSync(join(dist, ".nojekyll"), "");
  return pages.length;
}
