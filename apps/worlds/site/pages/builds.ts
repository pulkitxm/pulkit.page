import type { z } from "zod";
import { directoryPath, isExperiment, pickBand, shelves, thumbOf } from "../builds.ts";
import { html, type Markup, raw } from "../html.ts";
import type { activitySchema } from "../lib/activity-schema.ts";
import { rounded } from "../lib/round.ts";
import { buildCard, type Shown, starred } from "./card.ts";
import { frame, shell } from "./shell.ts";

interface Kind {
  id: string;
  label: string;
  count: number;
}

const views = [
  { id: "cards", label: "Cards", icon: "M0 0h5v5H0zM7 0h5v5H7zM0 7h5v5H0zM7 7h5v5H7z" },
  {
    id: "wall",
    label: "Wall",
    icon: "M0 0h3v3H0zM4.5 0h3v3h-3zM9 0h3v3H9zM0 4.5h3v3H0zM4.5 4.5h3v3h-3zM9 4.5h3v3H9zM0 9h3v3H0zM4.5 9h3v3h-3zM9 9h3v3H9z",
  },
] as const;

function toolbar(kinds: readonly Kind[], total: number): Markup {
  const choices = [{ id: "all", label: "All", count: total }, ...kinds];
  return html`<form class="toolbar" role="search" aria-label="Projects" data-shelf>
          <label class="seek">
            <span class="sr-only">Search projects</span>
            <input type="search" name="q" placeholder="Search ${rounded(total)} projects" autocomplete="off" data-seek />
          </label>
          <button type="submit" class="sr-only" tabindex="-1">Search</button>
          <fieldset class="chips">
            <legend class="sr-only">Kind</legend>
            ${choices.map(({ id, label, count }) => html`<label><input type="radio" name="kind" value="${id}"${id === "all" && raw(" checked")} /><span>${label}</span><small>${rounded(count)}</small></label>`)}
          </fieldset>
          <fieldset class="switch">
            <legend class="sr-only">View</legend>
            ${views.map(({ id, label, icon }) => html`<label title="${label}"><input type="radio" name="view" value="${id}"${id === "cards" && raw(" checked")} aria-label="${label}" /><svg viewBox="0 0 12 12" aria-hidden="true"><path d="${icon}" /></svg></label>`)}
          </fieldset>
        </form>`;
}

function shelfOf(kinds: readonly Kind[], builds: readonly Shown[], links: boolean): Markup {
  return html`${toolbar(kinds, builds.length)}
        <output class="sr-only" data-status>${rounded(builds.length)} projects</output>
        <div class="shelf">
          <div class="grid">
            ${builds.map((build, index) => buildCard(build, links && index === 0, links))}
          </div>
          <p class="nothing" hidden>Nothing matches that. Try a language, like Rust or Swift.</p>
        </div>`;
}

export function directoryBand(builds: readonly Shown[]): Markup {
  const experiments = builds.filter(isExperiment);
  const stars = builds.find((build) => build.slug === "claude-directory")?.stars;
  const shown = pickBand(builds);
  return html`<section class="band">
          <div>
            <h2>Claude directory</h2>
            <p>${rounded(experiments.length)} interface experiments, all open source.${stars && html` <strong>${starred(stars)} on GitHub.</strong>`}</p>
            <div class="keys">
              <a class="key dark" href="${directoryPath}">Open the directory</a>
              <a class="key" href="https://github.com/pulkitxm/claude-directory" target="_blank" rel="noopener">Star it on GitHub</a>
            </div>
          </div>
          <ul>${shown.map((build) => html`<li><a href="${build.path}" aria-label="${build.title}"><span class="cover" data-picture="${build.path}"><img src="${thumbOf(build)}" srcset="${thumbOf(build)} 320w, ${build.small} 840w" sizes="(width <= 700px) 20vw, 190px" width="720" height="450" alt="" loading="lazy" decoding="async" /></span></a></li>`)}</ul>
        </section>`;
}

export function buildsPage(builds: readonly Shown[]): string {
  const kinds = shelves.map(({ id, label }) => ({
    id,
    label,
    count: builds.filter((build) => build.shelf === id).length,
  }));
  return shell({
    path: "/projects",
    title: "Projects by Pulkit",
    description: `${rounded(builds.length)} public projects by Pulkit: developer tools, Mac apps, browser games and interface experiments.`,
    script: "builds",
    markdown: true,
    current: "builds",
    body: frame({
      title: "Projects",
      intro: "Mac apps, terminal tools, browsers, games and a lot of interface experiments.",
      content: html`${directoryBand(builds)}
        ${shelfOf(kinds, builds, false)}`,
    }),
  });
}

export function directoryPage(
  builds: readonly Shown[],
  activity: z.infer<typeof activitySchema>,
): string {
  const groups = Map.groupBy(builds, (build) => build.group ?? "");
  const kinds = [...groups].map(([id, members]) => ({
    id,
    label: members[0]?.type ?? id,
    count: members.length,
  }));
  const repository = "https://github.com/pulkitxm/claude-directory";
  return shell({
    path: directoryPath,
    title: "Claude directory by Pulkit",
    description:
      "Interactive interfaces, motion studies and developer tools, with recordings, live previews and source code.",
    script: "builds",
    markdown: true,
    current: "builds",
    body: frame({
      title: "Claude directory",
      intro: "Interactive interfaces, motion studies and developer tools.",
      actions: html`<a class="key dark" href="${repository}" target="_blank" rel="noopener">${starred(activity.directoryStars)} on GitHub</a>
          <a class="key" href="${repository}/issues/new" target="_blank" rel="noopener">Report an issue</a>`,
      content: shelfOf(
        kinds.toSorted((left, right) => right.count - left.count),
        builds,
        true,
      ),
    }),
  });
}
