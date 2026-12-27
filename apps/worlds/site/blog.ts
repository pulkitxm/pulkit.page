import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { forwardingFile, forwardingPage, pageRoute } from "@pulkit/shared/page-routes";
import { repositoryRoot } from "@pulkit/shared/repository";
import { blogFiles } from "./crawl.ts";
import { blogOrigin, origin } from "./lib/origin.ts";
import type { Post } from "./posts.ts";

const section = /^\/writing(?![\w.-])/;
const ownFile = /^\/(?:assets\/|scripts\/|[\w-]+\.(?:css|ico|json|xml|txt)(?:\?|$))/;
const shared = ["demos", "embeds", "fonts", "katex", "favicon.svg", "analytics.js"];
const pictures = ["covers/thumbnails.webp", "covers/touch-icon.png", "cards/404.jpg"];
const texts = /\.(?:html|json|md|txt|xml)$/;

function withAddresses(text: string, move: (path: string) => string): string {
  return text
    .replace(/https:\/\/pulkit\.page\/writing(?![\w.-])/g, blogOrigin)
    .replaceAll(`${origin}/assets/cards/writing`, `${blogOrigin}/assets/cards/writing`)
    .replace(
      /(\s(?:href|data-tile)="|"href":")(\/[^"]*)"/g,
      (_, start: string, path: string) => `${start}${move(path)}"`,
    );
}

function fromPortfolio(path: string): string {
  if (path === "/feed.xml") {
    return blogOrigin + path;
  }
  return section.test(path) ? path.replace(section, blogOrigin) : path;
}

function fromBlog(path: string): string {
  if (section.test(path)) {
    return path.replace(section, "") || "/";
  }
  return ownFile.test(path) ? path : `${origin}${path === "/" ? "" : path}`;
}

function filesIn(folder: string): string[] {
  return readdirSync(folder, { recursive: true, encoding: "utf8" }).filter(
    (file) => texts.test(file) && !file.startsWith("assets/"),
  );
}

function rewrite(folder: string, move: (path: string) => string): void {
  for (const file of filesIn(folder)) {
    const path = join(folder, file);
    writeFileSync(path, withAddresses(readFileSync(path, "utf8"), move));
  }
}

function copyAssets(dist: string, blog: string): void {
  for (const name of [...shared, ...pictures]) {
    const from = join(dist, "assets", name);
    if (existsSync(from)) {
      cpSync(from, join(blog, "assets", name), { recursive: true });
    }
  }
  for (const source of ["apps/blog/assets/content", "packages/theme/assets/content"]) {
    cpSync(join(repositoryRoot, source), join(blog, "assets/content"), { recursive: true });
  }
  for (const file of readdirSync(join(dist, "assets"))) {
    if (file.startsWith("analytics-sdk")) {
      copyFileSync(join(dist, "assets", file), join(blog, "assets", file));
    }
  }
  mkdirSync(join(blog, "assets/cards"), { recursive: true });
  for (const card of readdirSync(join(dist, "assets/cards"))) {
    if (card.startsWith("writing")) {
      renameSync(join(dist, "assets/cards", card), join(blog, "assets/cards", card));
    }
  }
}

export function moveBlog(dist: string, blog: string, posts: readonly Post[]): void {
  rmSync(blog, { recursive: true, force: true });
  mkdirSync(blog, { recursive: true });
  rmSync(join(dist, "writing/index.html"), { force: true });
  renameSync(join(dist, "writing"), blog);
  renameSync(join(dist, "writing.html"), join(blog, "index.html"));
  renameSync(join(dist, "feed.xml"), join(blog, "feed.xml"));
  for (const name of ["404.html", "favicon.ico", "search.json", "styles.css", "writing.css"]) {
    copyFileSync(join(dist, name), join(blog, name));
  }
  cpSync(join(dist, "scripts"), join(blog, "scripts"), { recursive: true });
  copyFileSync(join(repositoryRoot, "apps/blog/CNAME"), join(blog, "CNAME"));
  copyAssets(dist, blog);
  const paths = filesIn(blog)
    .filter((file) => file.endsWith(".html") && !/(?:^404|\/index)\.html$/.test(file))
    .map(pageRoute);
  for (const [name, text] of blogFiles(paths, posts)) {
    writeFileSync(join(blog, name), text);
  }
  rewrite(blog, fromBlog);
  for (const path of paths.filter((entry) => entry !== "/")) {
    writeFileSync(join(blog, forwardingFile(path)), forwardingPage(path, blogOrigin));
  }
  rewrite(dist, fromPortfolio);
}
