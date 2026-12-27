import { type Build, shelves } from "../builds.ts";
import { html, type Markup, raw } from "../html.ts";
import { atlasColumns } from "../tiles.ts";
import { footer, shell } from "./shell.ts";

export function mosaic(index: number, total: number, color = ""): Markup {
  const rows = Math.ceil(total / atlasColumns);
  const across = ((index % atlasColumns) / (atlasColumns - 1)) * 100;
  const down = (Math.floor(index / atlasColumns) / Math.max(1, rows - 1)) * 100;
  return raw(
    `style="--at: ${across.toFixed(3)}% ${down.toFixed(3)}%; --sheet: ${atlasColumns * 100}% ${rows * 100}%${color && `; --color: ${color}`}"`,
  );
}

function hue(color: string): number {
  const [light = 0, chroma = 0, angle = 0] = (color.match(/[\d.]+/g) ?? []).map(Number);
  return chroma < 0.05 ? light - 1 : angle;
}

export function buildCard(
  build: Build,
  builds: readonly Build[],
  color: string,
  eager = false,
): Markup {
  return html`<article class="build" data-build data-shelf="${build.shelf}" data-hue="${hue(color)}" data-words="${[build.title, build.tagline, build.type, ...build.stack].join(" ").toLowerCase()}">
            <a href="/builds/${build.slug}/" data-color="${color}"${build.video && html` data-video="${build.video}"`}>
              <span class="cover" ${mosaic(builds.indexOf(build), builds.length, color)}><img src="${build.image}" width="1280" height="800" alt="" ${raw(eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"')} /></span>
              <strong>${build.title}</strong>
              <span class="tagline">${build.tagline}</span>
            </a>
          </article>`;
}

export function buildsPage(builds: readonly Build[], colors: readonly string[]): string {
  const count = (shelf: string) => builds.filter((build) => build.shelf === shelf).length;
  return shell({
    path: "/builds/",
    title: "Builds by Pulkit",
    description: `All ${builds.length} of Pulkit's public builds: developer tools, Mac apps, browser games and interface experiments.`,
    script: "builds",
    current: "builds",
    image: "/assets/builds/claude-directory.webp",
    body: html`<main id="main" class="page">
      <header class="page-top">
        <h1>${builds.length} builds</h1>
        <p>My own projects first, then every public interface from the Claude directory. Drag the size down to see them all at once.</p>
      </header>
      <form class="filters" role="search" aria-label="Builds">
        <label class="seek">
          <span class="sr-only">Search builds</span>
          <input type="search" name="q" placeholder="Search builds" autocomplete="off" />
        </label>
        <button type="submit" class="sr-only" tabindex="-1">Search</button>
        <label>
          <span>Kind</span>
          <select name="shelf">
            <option value="all">All kinds</option>
            ${shelves.map(({ id, label }) => html`<option value="${id}">${label} (${count(id)})</option>`)}
          </select>
        </label>
        <label>
          <span>Order</span>
          <select name="order">
            <option value="usual">Projects first</option>
            <option value="color">By colour</option>
          </select>
        </label>
        <label class="size">
          <span>Size</span>
          <input type="range" name="size" min="0" max="3" step="1" value="2" />
        </label>
        <output data-status>${builds.length} builds</output>
      </form>
      <div class="grid medium">
        ${builds.map((build, index) => buildCard(build, builds, colors[index] ?? "", index < 3))}
      </div>
      <p class="nothing" hidden>Nothing matches that. Try a language, like Rust or Swift.</p>
    </main>
    ${footer}`,
  });
}
