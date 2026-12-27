import type { z } from "zod";
import { type Build, directoryPath, shelves } from "../builds.ts";
import { html, type Markup, raw } from "../html.ts";
import type { activitySchema } from "../lib/activity-schema.ts";
import { buildCard, type Shown } from "./card.ts";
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
  return html`<form class="toolbar" role="search" aria-label="Builds" data-shelf>
          <label class="seek">
            <span class="sr-only">Search builds</span>
            <input type="search" name="q" placeholder="Search ${total} builds" autocomplete="off" data-seek />
          </label>
          <button type="submit" class="sr-only" tabindex="-1">Search</button>
          <fieldset class="chips">
            <legend class="sr-only">Kind</legend>
            ${choices.map(({ id, label, count }) => html`<label><input type="radio" name="kind" value="${id}"${id === "all" && raw(" checked")} /><span>${label}</span><small>${count}</small></label>`)}
          </fieldset>
          <fieldset class="switch">
            <legend class="sr-only">View</legend>
            ${views.map(({ id, label, icon }) => html`<label title="${label}"><input type="radio" name="view" value="${id}"${id === "cards" && raw(" checked")} aria-label="${label}" /><svg viewBox="0 0 12 12" aria-hidden="true"><path d="${icon}" /></svg></label>`)}
          </fieldset>
        </form>`;
}

function shelfOf(kinds: readonly Kind[], builds: readonly Shown[], links: boolean): Markup {
  return html`${toolbar(kinds, builds.length)}
        <output class="sr-only" data-status>${builds.length} builds</output>
        <div class="shelf">
          <div class="grid">
            ${builds.map((build, index) => buildCard(build, index === 0, links))}
          </div>
          <p class="nothing" hidden>Nothing matches that. Try a language, like Rust or Swift.</p>
        </div>`;
}

export function buildsPage(builds: readonly Shown[]): string {
  const kinds = shelves.map(({ id, label }) => ({
    id,
    label,
    count: builds.filter((build) => build.shelf === id).length,
  }));
  return shell({
    path: "/builds/",
    title: "Builds by Pulkit",
    description: `All ${builds.length} of Pulkit's public builds: developer tools, Mac apps, browser games and interface experiments.`,
    script: "builds",
    current: "builds",
    body: frame({
      title: "Builds",
      intro:
        "Mac apps, terminal tools, browsers, games and a lot of interface experiments. All of it is public, and every one has a page that explains how it works.",
      actions: html`<a class="key" href="${directoryPath}">Open the Claude directory</a>`,
      content: shelfOf(kinds, builds, false),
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
    current: "builds",
    body: frame({
      title: "Claude directory",
      intro:
        "Interactive interfaces, motion studies and developer tools. Watch a recording, open a live preview, or take the source.",
      actions: html`<a class="key dark" href="${repository}" target="_blank" rel="noopener">${activity.directoryStars} stars on GitHub</a>
          <a class="key" href="${repository}/issues/new" target="_blank" rel="noopener">Report an issue</a>`,
      content: shelfOf(
        kinds.toSorted((left, right) => right.count - left.count),
        builds,
        true,
      ),
    }),
  });
}

export function isExperiment(build: Build): boolean {
  return build.group !== undefined;
}
