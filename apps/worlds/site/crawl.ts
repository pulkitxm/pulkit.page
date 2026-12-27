import { escapeXml } from "@pulkit/shared/html";
import { forwardingFile, forwardingPage } from "@pulkit/shared/page-routes";
import { type Build, directoryPath, isExperiment } from "./builds.ts";
import { blogOrigin, origin } from "./lib/origin.ts";
import type { Entry } from "./library.ts";
import type { Post } from "./posts.ts";

interface Library {
  builds: readonly Build[];
  posts: readonly Post[];
  experience: readonly Entry[];
  events: readonly Entry[];
  documents: readonly Entry[];
  about: string;
}

interface Listed {
  path: string;
  title: string;
  description: string;
}

const retiredPages = [2, 3, 4, 5, 6, 7].map((page) => `${directoryPath}/pages/${page}`);

function sitemap(
  paths: readonly string[],
  dates: ReadonlyMap<string, string>,
  site = origin,
): string {
  const rows = paths.map((path) => {
    const date = dates.get(path);
    return `  <url><loc>${escapeXml(site + path)}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`;
  });
  return `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

function robots(site: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`;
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
  <id>${blogOrigin}/</id>
  <link href="${blogOrigin}/" />
  <link rel="self" href="${blogOrigin}/feed.xml" />
  <updated>${posts[0]?.date}T00:00:00Z</updated>
  <author><name>Pulkit</name><uri>${origin}/</uri></author>
${entries.join("\n")}
</feed>
`;
}

export function markdownOf(path: string): string {
  return path === "/" ? "/index.md" : `${path}.md`;
}

function list(title: string, entries: readonly Listed[], address = markdownOf): string {
  return `${title}\n\n${entries.map((entry) => `- [${entry.title}](${origin}${address(entry.path)}): ${entry.description}`).join("\n")}\n`;
}

function guide(library: Library): string {
  const { builds, posts, experience, documents } = library;
  return [
    "# Pulkit\n\n> Engineer. Builds developer tools, Mac apps, games and interfaces, and writes about them.\n",
    list("## Experience", experience),
    list("## Documents", documents),
    list(
      "## Projects",
      builds.filter(({ repo }) => repo),
      (path) => path,
    ),
    list("## Writing", posts),
  ].join("\n");
}

function experimentText({ title, description, source, live }: Build): string {
  const links = [...(live ? [`- [Live preview](${live})`] : []), `- [Source on GitHub](${source})`];
  return `# ${title}\n\n${description}\n\n${links.join("\n")}\n`;
}

export function blogFiles(paths: readonly string[], posts: readonly Post[]): [string, string][] {
  const dates = new Map(posts.map(({ original, date }) => [new URL(original).pathname, date]));
  return [
    ["sitemap.xml", sitemap(paths, dates, blogOrigin)],
    ["robots.txt", robots(blogOrigin)],
    ["llms.txt", list("# Pulkit's blog", posts)],
  ];
}

export function crawlerFiles(paths: readonly string[], library: Library): [string, string][] {
  const { posts, experience, events, documents } = library;
  const { builds } = library;
  const experiments = builds.filter(isExperiment);
  const directory = list("# Claude directory", experiments);
  const samePath = (path: string) => path;
  const dates = new Map(events.map(({ path, date }) => [path, date]));
  return [
    [
      "sitemap.xml",
      sitemap(
        paths.filter((path) => !/^\/writing(?:\/|$)/.test(path)),
        dates,
      ),
    ],
    ["robots.txt", robots(origin)],
    ["feed.xml", feed(posts)],
    ["llms.txt", guide(library)],
    ["index.md", guide(library)],
    ["about.md", library.about],
    ["exp.md", list("# Experience", experience)],
    ["events.md", list("# Events", events)],
    [
      "projects.md",
      list(
        "# Projects",
        builds.filter(({ repo }) => repo),
        samePath,
      ),
    ],
    ...[directoryPath, ...retiredPages].map((path): [string, string] => [
      markdownOf(path).slice(1),
      directory,
    ]),
    ...experiments.map((build): [string, string] => [
      markdownOf(build.path).slice(1),
      experimentText(build),
    ]),
    ...[...posts, ...experience, ...events, ...documents].map(
      ({ path, text }): [string, string] => [markdownOf(path).slice(1), text],
    ),
    ...retiredPages.map((path): [string, string] => [
      forwardingFile(path),
      forwardingPage(directoryPath, origin),
    ]),
  ];
}
