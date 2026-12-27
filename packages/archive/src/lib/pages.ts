import { existsSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { walkFiles } from "@pulkit/shared/files";
import { pageFile } from "@pulkit/shared/page-routes";

export interface Page {
  source: string;
  route: string;
  output: string;
}

const partialPattern = /\{\{\s*>\s*([a-z0-9-]+(?:\/[a-z0-9-]+)*)\s*\}\}/g;
export const notFoundSource = "404.html";

export function discoverPages(root: string): Page[] {
  const directory = join(root, "pages");
  if (!existsSync(directory)) {
    throw new Error(`Missing pages directory in ${root}`);
  }
  const pages = walkFiles(directory)
    .filter((file) => file.endsWith(".html"))
    .map((file) => pageFor(relative(directory, file).split(sep).join("/")))
    .sort((left, right) => left.route.localeCompare(right.route));
  if (!pages.some((page) => page.route === "/")) {
    throw new Error(`Missing pages/index.html in ${root}`);
  }
  return pages;
}

export function pageFor(source: string): Page {
  if (source === notFoundSource) {
    return { source, route: "/404.html", output: notFoundSource };
  }
  const stem = source.replace(/\.html$/, "");
  const segments = stem.split("/").filter((segment) => segment !== "index");
  if (segments.length === 0) {
    return { source, route: "/", output: "index.html" };
  }
  const path = segments.join("/");
  return { source, route: `/${path}`, output: pageFile(`/${path}`) };
}

function renderPartials(root: string, template: string, trail: readonly string[] = []): string {
  return template.replace(partialPattern, (_match, name: string) => {
    if (trail.includes(name)) {
      throw new Error(`Circular partial: ${[...trail, name].join(" > ")}`);
    }
    const file = join(root, "partials", `${name}.html`);
    if (!existsSync(file)) {
      throw new Error(`Missing partial: ${name}`);
    }
    return renderPartials(root, readFileSync(file, "utf8").trimEnd(), [...trail, name]);
  });
}

export function renderPage(root: string, page: Page): string {
  const html = renderPartials(root, readFileSync(join(root, "pages", page.source), "utf8"));
  const leftover = html.match(/\{\{[^}]*\}\}/);
  if (leftover) {
    throw new Error(`${page.source}: unknown placeholder ${leftover[0]}`);
  }
  return html.endsWith("\n") ? html : `${html}\n`;
}
