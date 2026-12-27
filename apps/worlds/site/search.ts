import type { Entry } from "../scripts/lib/finder.ts";
import { type Build, directoryPath } from "./builds.ts";
import type { Entry as Document } from "./library.ts";
import { isExperiment } from "./pages/builds.ts";
import type { Post } from "./posts.ts";

interface Contents {
  builds: readonly Build[];
  posts: readonly Post[];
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
  page(
    "Work with me",
    "What I build, how long it takes",
    "/work-with-me/",
    "hire services freelance price",
    true,
  ),
  page("Builds", "Everything I made in public", "/builds/", "projects work"),
  page("Writing", "All posts", "/writing/", "blog articles"),
  page(
    "Tools",
    "Things I built that you can use",
    "/tools/",
    "free install download command",
    true,
  ),
  page(
    "How I use AI",
    "Tokens, models and the story",
    "/ai/",
    "claude codex cursor opus usage",
    true,
  ),
  page("About", "How I got here", "/about/", "story bio journey"),
  page("Experience", "Teams I have worked with", "/exp/", "jobs career"),
  page("Events", "Hackathons, talks and meetups", "/events/", "photos"),
  page("Claude directory", "Has its own search", directoryPath, "experiments interfaces"),
  page("Résumé", "One page, as a PDF", "/resume/", "resume cv"),
  page("Contact", "Every way to reach me", "/contact/", "email call"),
  page("Tools I use", "Desk, laptop and software", "/gears/", "setup uses gear"),
  page("Old versions", "This site since 2023", "/designs/", "portfolio designs"),
  page("Guestbook", "Leave a note", "/guestbook/", "sign"),
];

export function readSearch(contents: Contents): Entry[] {
  const { builds, posts, experience, events } = contents;
  const shown = builds.flatMap((build, tile) =>
    isExperiment(build)
      ? []
      : [
          {
            title: build.title,
            note: build.tagline,
            group: "Builds",
            href: build.path,
            words: [build.type, ...build.stack].join(" "),
            tile,
          },
        ],
  );
  return [
    ...pages,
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
}
