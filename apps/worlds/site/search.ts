import { pageFile, pageRoute } from "@pulkit/shared/page-routes";
import type { Entry } from "../scripts/lib/finder.ts";
import { type Build, directoryPath, isExperiment } from "./builds.ts";
import type { Entry as Document } from "./library.ts";
import { outline } from "./markdown.ts";
import type { Post, Series } from "./posts.ts";

interface Contents {
  builds: readonly Build[];
  posts: readonly Post[];
  series: readonly Series[];
  experience: readonly Document[];
  events: readonly Document[];
}

const page = (title: string, note: string, href: string, words: string, first = false): Entry => ({
  title,
  note,
  href,
  words,
  group: "Pages",
  ...(first && { first }),
});

const pages: Entry[] = [
  page("Home", "Where this site starts", "/", "start front"),
  page(
    "Work with me",
    "What I build, how long it takes",
    "/work-with-me",
    "hire services freelance price",
    true,
  ),
  page("Projects", "Everything I made in public", "/projects", "builds work"),
  page("Writing", "All posts", "/writing", "blog articles"),
  page("Tools", "Things I built that you can use", "/tools", "free install download command", true),
  page(
    "How I use AI",
    "Tokens, models and the story",
    "/ai",
    "claude codex cursor opus usage",
    true,
  ),
  page("About", "How I got here", "/about", "story bio journey"),
  page("Experience", "Teams I have worked with", "/exp", "jobs career"),
  page("Events", "Hackathons, talks and meetups", "/events", "photos"),
  page("Claude directory", "Every interface I made with Claude", directoryPath, "experiments"),
  page("Résumé", "One page, as a PDF", "/resume", "resume cv"),
  page("Contact", "Every way to reach me", "/contact", "email call"),
  page("Tools I use", "Desk, laptop and software", "/gears", "setup uses gear"),
  page("Old versions", "This site since 2023", "/designs", "portfolio designs"),
  page("Guestbook", "Leave a note", "/guestbook", "sign"),
];

const usualShare = 0.3;

function wordsIn(markup: string): Set<string> {
  const text = markup
    .replace(/<(script|style|svg|pre)[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>|&\w+;/g, " ")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
  return new Set(text.match(/[a-z][a-z0-9+#]{3,}/g));
}

function mainOf(markup: string): string {
  return /<main[\s\S]*<\/main>/.exec(markup)?.[0] ?? "";
}

function withText(entries: readonly Entry[], outputs: ReadonlyMap<string, string>): Entry[] {
  const lists = (href: string) =>
    entries.some(
      (other) => other.href !== href && other.href.startsWith(href === "/" ? "/" : `${href}/`),
    );
  const read = entries.map((entry) => {
    const markup = lists(entry.href) ? "" : mainOf(outputs.get(pageFile(entry.href)) ?? "");
    return { entry, words: wordsIn(markup), headings: outline(markup) };
  });
  const uses = new Map<string, number>();
  for (const word of read.flatMap(({ words }) => [...words])) {
    uses.set(word, (uses.get(word) ?? 0) + 1);
  }
  const rare = (word: string) => (uses.get(word) ?? 0) < read.length * usualShare;
  return [
    ...read.map(({ entry, words }) => ({
      ...entry,
      ...(entry.href !== directoryPath && { text: [...words].filter(rare).join(" ") }),
    })),
    ...read.flatMap(({ entry, headings }) =>
      headings.map(({ id, text }) => ({
        title: text.replaceAll("&amp;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"'),
        note: entry.title,
        group: "Sections",
        href: `${entry.href}#${id}`,
      })),
    ),
  ];
}

function requireEveryPage(
  entries: readonly Entry[],
  outputs: ReadonlyMap<string, string>,
  experiments: readonly Build[],
): void {
  const known = new Set(
    [...entries, ...experiments.map(({ path }) => ({ href: path }))].map(({ href }) => href),
  );
  const missing = [...outputs.keys()]
    .filter((path) => path.endsWith(".html") && path !== "404.html")
    .map(pageRoute)
    .filter((path) => !known.has(path));
  if (missing.length > 0) {
    throw new Error(`The search does not know these pages: ${missing.join(", ")}`);
  }
}

export function readSearch(contents: Contents, outputs: ReadonlyMap<string, string>): Entry[] {
  const { builds, posts, series, experience, events } = contents;
  const experiments = builds.filter(isExperiment);
  const shown = builds.flatMap((build, tile) =>
    isExperiment(build)
      ? []
      : [
          {
            title: build.title,
            note: build.tagline,
            group: "Projects",
            href: build.path,
            words: [build.type, ...build.stack].join(" "),
            tile,
          },
        ],
  );
  const inside = [...new Set(experiments.flatMap(({ title, stack }) => [title, ...stack]))];
  const entries: Entry[] = [
    ...pages.map((entry) => ({
      ...entry,
      ...(entry.href === directoryPath && {
        text: inside.join(" ").toLowerCase(),
        asks: true,
      }),
    })),
    ...series.map(({ title, description, path }) => page(title, description, path, "blog series")),
    ...shown.map((entry, index) => ({ ...entry, ...(index < 4 && { first: true }) })),
    ...posts.map((post, index) => ({
      title: post.title,
      note: post.description,
      group: "Writing",
      href: post.path,
      words: post.tags.join(" "),
      ...(index < 2 && { first: true }),
    })),
    ...experience.map(({ title, role = "", period = "", path }) => ({
      title,
      note: [role, period].filter(Boolean).join(", "),
      group: "Experience",
      href: path,
    })),
    ...events.map(({ title, description, path }) => ({
      title,
      note: description,
      group: "Events",
      href: path,
    })),
  ];
  requireEveryPage(entries, outputs, experiments);
  return withText(entries, outputs);
}
