import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { fetchProjectList } from "@pulkit/engine/src/site/github-projects.ts";
import sharp from "sharp";
import { parse } from "yaml";
import { z } from "zod";
import { slugOf } from "./builds.ts";
import { githubPath, githubSchema } from "./lib/github-schema.ts";
import { rounded } from "./lib/round.ts";

const root = join(import.meta.dir, "..");
const repositorySchema = z.object({
  data: z.object({
    repository: z.object({
      isPrivate: z.boolean(),
      description: z.string().nullable(),
      homepageUrl: z.string().nullable(),
      stargazerCount: z.number().int(),
      createdAt: z.string(),
      languages: z.object({ nodes: z.array(z.object({ name: z.string() })) }),
    }),
  }),
});
const knownSchema = z.record(z.string(), z.looseObject({ repo: z.string() }));

async function readRepository(repo: string) {
  const [owner = "", name = ""] = repo.split("/");
  const query = `{ repository(owner: "${owner}", name: "${name}") {
    isPrivate description homepageUrl stargazerCount createdAt
    languages(first: 3, orderBy: { field: SIZE, direction: DESC }) { nodes { name } }
  } }`;
  const reply = await Bun.$`gh api graphql -f query=${query}`.quiet().json();
  return repositorySchema.parse(reply).data.repository;
}

async function drawCover(repo: string): Promise<void> {
  const file = join(root, `assets/builds/${slugOf(repo)}.webp`);
  if (existsSync(file)) {
    return;
  }
  const response = await fetch(`https://opengraph.githubassets.com/1/${repo}`);
  if (!response.ok) {
    throw new Error(`No picture for ${repo}: ${response.status}`);
  }
  const picture = await sharp(await response.arrayBuffer())
    .resize(1280, 800, { fit: "contain", background: "#fff" })
    .webp({ quality: 82 })
    .toBuffer();
  writeFileSync(file, picture);
}

const projects = knownSchema.parse(parse(readFileSync(join(root, "builds/projects.yaml"), "utf8")));
const known = new Set(Object.values(projects).map(({ repo }) => repo));
const { projects: list } = await fetchProjectList("pulkitxm", "tools-and-projects");
const repositories = new Set([
  ...known,
  ...list.map(({ url }) => url.replace("https://github.com/", "")),
]);
const found = await Promise.all(
  [...repositories].sort().map(async (repo) => ({ repo, ...(await readRepository(repo)) })),
);
const open = found.filter((entry) => !entry.isPrivate);
const added = open.filter(
  ({ repo, description }) => !known.has(repo) && description && repo !== "pulkitxm/pulkit.page",
);
const github = githubSchema.parse({
  stars: Object.fromEntries(open.map(({ repo, stargazerCount }) => [repo, stargazerCount])),
  listed: added.map(({ repo, description, homepageUrl, createdAt, languages }) => ({
    repo,
    title: repo.split("/")[1],
    description: description?.replaceAll("\u2014", "-"),
    started: createdAt.slice(0, 10),
    stack: languages.nodes.map(({ name }) => name),
    ...(homepageUrl?.startsWith("http") && { site: homepageUrl }),
  })),
});
await Promise.all(github.listed.map(({ repo }) => drawCover(repo)));
writeFileSync(join(root, githubPath), `${JSON.stringify(github, null, 2)}\n`);
const counted = /\[[\d,]+\+? stars on GitHub\]\(https:\/\/github\.com\/([^)]+)\/stargazers\)/g;
for (const site of ["page", "blog"]) {
  const folder = join(root, "..", site, "content");
  for (const name of new Bun.Glob("**/*.md").scanSync(folder)) {
    const text = readFileSync(join(folder, name), "utf8");
    const renewed = text.replace(counted, (link, repo: string) => {
      const stars = github.stars[repo];
      return stars === undefined
        ? link
        : `[${rounded(stars)} stars on GitHub](https://github.com/${repo}/stargazers)`;
    });
    if (renewed !== text) {
      writeFileSync(join(folder, name), renewed);
    }
  }
}
process.stdout.write(`${open.length} repositories, ${added.length} new\n`);
