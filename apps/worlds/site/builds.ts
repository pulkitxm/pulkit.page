import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readExperimentCatalog } from "@pulkit/shared/experiment-catalog";
import { escapeHtml } from "@pulkit/shared/html";
import { repositoryRoot } from "@pulkit/shared/repository";
import { Marked } from "marked";
import { parse } from "yaml";
import { z } from "zod";
import { joinShortSections } from "./lib/flow.ts";
import { githubSchema } from "./lib/github-schema.ts";

const content = join(import.meta.dir, "../builds");
const markdown = new Marked({ async: false });

export const directoryPath = "/claude-directory";

export const shelves = [
  { id: "tools", label: "Tools and apps" },
  { id: "games", label: "Games" },
  { id: "extensions", label: "Extensions" },
  { id: "motion", label: "Motion" },
  { id: "sites", label: "Sites" },
  { id: "landing-pages", label: "Landing pages" },
  { id: "ui-design", label: "UI design" },
  { id: "portfolios", label: "Portfolios" },
  { id: "components", label: "Components" },
  { id: "shaders", label: "Shaders and 3D" },
] as const;

type Shelf = (typeof shelves)[number]["id"];

const fewestStars = 30;

export interface Build {
  slug: string;
  path: string;
  title: string;
  tagline: string;
  description: string;
  shelf: Shelf;
  type: string;
  group?: string;
  image: string;
  small: string;
  stack: readonly string[];
  body: string;
  source: string;
  live?: string;
  liveLabel?: string;
  repo?: string;
  video?: string;
  notices?: string;
  install?: string;
  started?: string;
  stars?: number;
  refreshed?: boolean;
}

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const projectSchema = z.strictObject({
  tagline: z.string().min(1).max(70),
  repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  site: z.url().optional(),
  kind: z.enum(["tool", "app", "game", "extension", "motion", "site"]),
  stack: z.array(z.string()).min(1),
  install: z.string().optional(),
  started: day.optional(),
  cover: z.literal("kept").optional(),
});
const projectsSchema = z.record(z.string(), projectSchema);
const experimentsSchema = z.record(
  z.string(),
  z.strictObject({ started: day, stack: z.array(z.string()).min(1) }),
);

const projectShelf = {
  tool: { shelf: "tools", type: "Developer tool" },
  app: { shelf: "tools", type: "App" },
  game: { shelf: "games", type: "Game" },
  extension: { shelf: "extensions", type: "Browser extension" },
  motion: { shelf: "motion", type: "Motion" },
  site: { shelf: "sites", type: "Website" },
} as const;

const experimentShelf: Readonly<Record<string, Shelf>> = {
  "3d-games": "shaders",
  "animations-loaders": "shaders",
  shaders: "shaders",
  "components-ui": "components",
  "hero-sections": "components",
  templates: "components",
  "landing-pages": "landing-pages",
  portfolios: "portfolios",
  "ui-design": "ui-design",
};

const leading = [
  "edith",
  "claude-directory",
  "quinjet",
  "hinge",
  "kimoyo",
  "slow-voyage",
  "orbit",
  "surfers",
  "orbweave",
  "veronica",
  "kaksha",
  "opus-in-motion",
];

function readStory(path: string): { title: string; body: string } {
  const text = readFileSync(join(content, `${path}.md`), "utf8");
  const match = /^# (.+)\n\n([\s\S]+)$/.exec(text);
  if (!match) {
    throw new Error(`${path}.md must start with a title`);
  }
  return { title: (match[1] ?? "").replace(/\\(?=\W)/g, ""), body: match[2] ?? "" };
}

function readData(name: string): unknown {
  return parse(readFileSync(join(content, `${name}.yaml`), "utf8"));
}

function summarize(body: string): string {
  const text = (body.trim().split("\n\n")[0] ?? "")
    .replace(/\s+/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*[\]\\]/g, "");
  return /^.+?\.(?=\s|$)/.exec(text)?.[0] ?? text;
}

export function slugOf(repo: string): string {
  return (repo.split("/")[1] ?? repo).toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function readGithub() {
  return githubSchema.parse(JSON.parse(readFileSync(join(content, "github.json"), "utf8")));
}

function shorten(text: string): string {
  const first = text.split(/[.:;]\s/)[0] ?? text;
  return first.length > 70 ? `${first.slice(0, first.lastIndexOf(" ", 67))}...` : first;
}

export function isExperiment(build: Build): boolean {
  return build.group !== undefined;
}

export function thumbOf(build: Build): string {
  return build.small.replace(".webp", "-thumb.webp");
}

export function pickBand<Entry extends Build>(builds: readonly Entry[]): Entry[] {
  const experiments = builds.filter(isExperiment);
  const step = Math.floor(experiments.length / 8);
  return experiments.filter((_, index) => index % step === 0).slice(0, 8);
}

function starsOf(stars = 0): { stars?: number } {
  return stars > fewestStars ? { stars } : {};
}

function readListed(): Build[] {
  const { listed, stars } = readGithub();
  return listed.map((entry) => {
    const slug = slugOf(entry.repo);
    return {
      slug,
      path: `/projects/${slug}`,
      title: entry.title,
      tagline: shorten(entry.description),
      description: entry.description,
      ...projectShelf.tool,
      image: `/assets/builds/${slug}.webp`,
      small: `/assets/covers/${slug}.webp`,
      stack: entry.stack,
      body: `<p>${escapeHtml(entry.description)}</p>`,
      source: `https://github.com/${entry.repo}`,
      repo: entry.repo,
      started: entry.started,
      ...starsOf(stars[entry.repo]),
      ...(entry.site && { live: entry.site, liveLabel: "Open the site", refreshed: true }),
    };
  });
}

function readProjects(): Build[] {
  const { stars } = readGithub();
  const rank = (slug: string) => {
    const place = leading.indexOf(slug);
    return place < 0 ? leading.length : place;
  };
  return Object.entries(projectsSchema.parse(readData("projects")))
    .map(([slug, project]): Build => {
      const { title, body } = readStory(`projects/${slug}`);
      return {
        slug,
        path: `/projects/${slug}`,
        title,
        tagline: project.tagline,
        description: summarize(body),
        ...projectShelf[project.kind],
        image: `/assets/builds/${slug}.webp`,
        small: `/assets/covers/${slug}.webp`,
        stack: project.stack,
        body: joinShortSections(markdown.parse(body, { async: false })),
        source: `https://github.com/${project.repo}`,
        repo: project.repo,
        ...starsOf(stars[project.repo]),
        ...(project.started && { started: project.started }),
        ...(project.site && {
          live: project.site,
          liveLabel: "Open the site",
          refreshed: project.cover !== "kept",
        }),
        ...(slug === "claude-directory" && { live: directoryPath, liveLabel: "Browse them all" }),
        ...(project.install && { install: project.install }),
      };
    })
    .sort(
      (left, right) =>
        rank(left.slug) - rank(right.slug) ||
        (right.started ?? "").localeCompare(left.started ?? ""),
    );
}

function readExperiments(): Build[] {
  const records = experimentsSchema.parse(readData("experiments"));
  return readExperimentCatalog(repositoryRoot).projects.map((project): Build => {
    const { body } = readStory(`experiments/${project.path}`);
    const assets = `/assets/project-previews/${project.name}`;
    const record = records[project.path];
    const cover = `/assets/builds/${project.name}.webp`;
    return {
      slug: project.name,
      path: `${directoryPath}/experiments/${project.name}`,
      title: project.title,
      tagline: project.summary.replace(/\.$/, ""),
      description: project.description,
      shelf: experimentShelf[project.group] ?? "components",
      type: project.category,
      group: project.group,
      image: existsSync(join(content, "..", cover)) ? cover : `${assets}/poster.webp`,
      small: `/assets/covers/${project.name}.webp`,
      video: `${assets}/demo.mp4`,
      notices: `${assets}/source-notices.txt`,
      stack: record?.stack ?? [],
      ...(record && { started: record.started }),
      body: joinShortSections(markdown.parse(body, { async: false })),
      source: project.source,
      live: project.preview,
      liveLabel: "Try it live",
    };
  });
}

export function readBuilds(): Build[] {
  const builds = [...readProjects(), ...readListed(), ...readExperiments()];
  const slugs = new Set(builds.map((build) => build.slug));
  if (slugs.size !== builds.length) {
    throw new Error("Two builds share a page address");
  }
  return builds;
}
