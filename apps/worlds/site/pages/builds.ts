import { type Build, shelves } from "../builds.ts";
import { html, type Markup, raw } from "../html.ts";
import { footer, shell } from "./shell.ts";

const wide = new Set([
  "edith",
  "claude-directory",
  "slow-voyage",
  "orbit",
  "kaksha",
  "opus-in-motion",
]);

export function buildCard(build: Build, eager = false): Markup {
  return html`<article class="build${wide.has(build.slug) && " wide"}" data-build data-shelf="${build.shelf}" data-words="${[build.title, build.tagline, build.type, ...build.stack].join(" ").toLowerCase()}">
            <a href="/builds/${build.slug}/"${build.video && html` data-video="${build.video}"`}>
              <span class="cover"><img src="${build.image}" width="1280" height="800" alt="" ${raw(eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"')} /></span>
              <strong>${build.title}</strong>
              <span class="tagline">${build.tagline}</span>
            </a>
          </article>`;
}

export function buildsPage(builds: readonly Build[]): string {
  const projects = builds.filter((build) => !build.video);
  const experiments = builds.filter((build) => build.video);
  const count = (shelf: string) => builds.filter((build) => build.shelf === shelf).length;
  return shell({
    path: "/builds/",
    title: "Builds by Pulkit",
    description: `All ${builds.length} of Pulkit's public builds: developer tools, Mac apps, browser games and interface experiments.`,
    script: "builds",
    current: "builds",
    image: "/assets/builds/claude-directory.webp",
    body: html`<main id="main" class="shelf">
      <section class="shelf-top">
        <h1>All my<br />builds</h1>
        <div class="marquee"><canvas aria-hidden="true"></canvas></div>
        <a class="marquee-name" href="/builds/edith/" data-marquee>Edith</a>
      </section>
      <form class="filters" role="search" aria-label="Builds">
        <label class="seek">
          <span class="sr-only">Search builds</span>
          <input type="search" name="q" placeholder="Search ${builds.length} builds" autocomplete="off" />
        </label>
        <button type="submit" class="sr-only" tabindex="-1">Search</button>
        <fieldset>
          <legend class="sr-only">Show</legend>
          <label><input type="radio" name="shelf" value="all" checked />All</label>
          ${shelves.map(({ id, label }) => html`<label><input type="radio" name="shelf" value="${id}" />${label} <small>${count(id)}</small></label>`)}
        </fieldset>
      </form>
      <p class="sr-only" role="status" data-status></p>
      <section class="group" data-group>
        <h2>Projects <small>${projects.length}</small></h2>
        <div class="projects">
          ${projects.map((build, index) => buildCard(build, index < 2))}
        </div>
      </section>
      <section class="group" data-group>
        <h2>Claude directory <small>${experiments.length}</small></h2>
        <p>My open source collection of interfaces. Hover a card to watch its recording.</p>
        <div class="experiments">
          ${experiments.map((build) => buildCard(build))}
        </div>
      </section>
      <p class="nothing" hidden>Nothing matches that. Try a language, like Rust or Swift.</p>
    </main>
    ${footer}`,
  });
}
