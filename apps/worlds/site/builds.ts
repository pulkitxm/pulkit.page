import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readExperimentCatalog } from "@pulkit/shared/experiment-catalog";
import { repositoryRoot } from "@pulkit/shared/repository";
import { Marked } from "marked";
import { parse } from "yaml";
import { z } from "zod";

const content = join(import.meta.dir, "../builds");
const markdown = new Marked({ async: false });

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

export interface Build {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  shelf: Shelf;
  type: string;
  image: string;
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
}

const projectSchema = z.strictObject({
  tagline: z.string().min(1).max(70),
  repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  site: z.url().optional(),
  kind: z.enum(["tool", "app", "game", "extension", "motion", "site"]),
  stack: z.array(z.string()).min(1),
  install: z.string().optional(),
  started: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});
const projectsSchema = z.record(z.string(), projectSchema);
const stacksSchema = z.record(z.string(), z.array(z.string()).min(1));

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
  const text = (body.trim().split("\n\n")[0] ?? "").replace(/\s+/g, " ").replace(/[`*[\]]/g, "");
  const sentences = text.match(/[^.]+\.(?=\s|$)/g) ?? [text];
  return (sentences[0] ?? text).trim();
}

function readProjects(): Build[] {
  const rank = (slug: string) => {
    const place = leading.indexOf(slug);
    return place < 0 ? leading.length : place;
  };
  return Object.entries(projectsSchema.parse(readData("projects")))
    .map(([slug, project]): Build => {
      const { title, body } = readStory(`projects/${slug}`);
      return {
        slug,
        title,
        tagline: project.tagline,
        description: summarize(body),
        ...projectShelf[project.kind],
        image: `/assets/builds/${slug}.webp`,
        stack: project.stack,
        body: markdown.parse(body, { async: false }),
        source: `https://github.com/${project.repo}`,
        repo: project.repo,
        ...(project.started && { started: project.started }),
        ...(project.site && { live: project.site, liveLabel: "Open the site" }),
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
  const stacks = stacksSchema.parse(readData("experiments"));
  return readExperimentCatalog(repositoryRoot).projects.map((project): Build => {
    const { body } = readStory(`experiments/${project.path}`);
    const assets = `/assets/project-previews/${project.name}`;
    return {
      slug: project.path.split("/").at(-1) ?? project.name,
      title: project.title,
      tagline: project.summary.replace(/\.$/, ""),
      description: project.description,
      shelf: experimentShelf[project.group] ?? "components",
      type: project.category,
      image: `${assets}/poster.webp`,
      video: `${assets}/demo.mp4`,
      notices: `${assets}/source-notices.txt`,
      stack: stacks[project.path] ?? [],
      body: markdown.parse(body, { async: false }),
      source: project.source,
      live: project.preview,
      liveLabel: "Try it live",
    };
  });
}

export function readBuilds(): Build[] {
  const builds = [...readProjects(), ...readExperiments()];
  const slugs = new Set(builds.map((build) => build.slug));
  if (slugs.size !== builds.length) {
    throw new Error("Two builds share a page address");
  }
  return builds;
}
