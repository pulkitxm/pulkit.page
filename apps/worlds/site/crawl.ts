import { escapeXml } from "@pulkit/shared/html";
import { type Build, directoryPath } from "./builds.ts";
import { origin } from "./lib/origin.ts";
import type { Entry } from "./library.ts";
import type { Post } from "./posts.ts";

interface Library {
  builds: readonly Build[];
  posts: readonly Post[];
  experience: readonly Entry[];
  events: readonly Entry[];
  documents: readonly Entry[];
}

interface Listed {
  path: string;
  title: string;
  description: string;
}

const moved = new Map([
  ["/projects/", "/builds/"],
  ...[2, 3, 4, 5, 6, 7].map((page): [string, string] => [
    `${directoryPath}pages/${page}/`,
    directoryPath,
  ]),
]);

function sitemap(paths: readonly string[], dates: ReadonlyMap<string, string>): string {
  const rows = paths.map((path) => {
    const date = dates.get(path);
    return `  <url><loc>${escapeXml(origin + path)}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`;
  });
  return `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

function feed(posts: readonly Post[]): string {
  const entries = posts.map(
    ({ path, title, description, date }) => `  <entry>
    <title>${escapeXml(title)}</title>
    <id>${origin}${path}</id>
    <link href="${origin}${path}" />
    <published>${date}T00:00:00Z</published>
    <updated>${date}T00:00:00Z</updated>
    <summary>${escapeXml(description)}</summary>
  </entry>`,
  );
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Pulkit</title>
  <subtitle>What I learned while building things</subtitle>
  <id>${origin}/</id>
  <link href="${origin}/" />
  <link rel="self" href="${origin}/feed.xml" />
  <updated>${posts[0]?.date}T00:00:00Z</updated>
  <author><name>Pulkit</name><uri>${origin}/</uri></author>
${entries.join("\n")}
</feed>
`;
}

function redirect(to: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page has moved</title>
    <link rel="canonical" href="${origin}${to}" />
    <meta name="robots" content="noindex" />
    <meta http-equiv="refresh" content="0; url=${to}" />
  </head>
  <body>
    <main><h1>This page has moved</h1><p><a href="${to}">Open the new page</a></p></main>
  </body>
</html>
`;
}

export function markdownOf(path: string): string {
  return `${path.slice(0, -1)}.md`;
}

function guide(library: Library): string {
  const list = (title: string, entries: readonly Listed[], address = markdownOf) =>
    `## ${title}\n\n${entries.map((entry) => `- [${entry.title}](${origin}${address(entry.path)}): ${entry.description}`).join("\n")}\n`;
  const { builds, posts, experience, documents } = library;
  return [
    "# Pulkit\n\n> Engineer. Builds developer tools, Mac apps, games and interfaces, and writes about them.\n",
    list("Experience", experience),
    list("Documents", documents),
    list(
      "Builds",
      builds.filter(({ repo }) => repo),
      (path) => path,
    ),
    list("Writing", posts),
  ].join("\n");
}

export function crawlerFiles(paths: readonly string[], library: Library): [string, string][] {
  const { posts, experience, events, documents } = library;
  const dates = new Map(posts.map(({ path, date }) => [path, date]));
  return [
    ["sitemap.xml", sitemap(paths, dates)],
    ["robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`],
    ["feed.xml", feed(posts)],
    ["llms.txt", guide(library)],
    ...[...posts, ...experience, ...events, ...documents].map(
      ({ path, text }): [string, string] => [markdownOf(path).slice(1), text],
    ),
    ...[...moved].map(([from, to]): [string, string] => [
      `${from.slice(1)}index.html`,
      redirect(to),
    ]),
  ];
}
