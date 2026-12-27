import type { Build } from "../builds.ts";
import { html, type Markup, raw } from "../html.ts";
import { buildCard, mosaic } from "./builds.ts";
import { footer, shell } from "./shell.ts";

const monthYear = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function related(build: Build, builds: readonly Build[]): Build[] {
  const score = (other: Build) =>
    Number(other.shelf === build.shelf) * 3 +
    Number(Boolean(other.video) === Boolean(build.video)) * 2 +
    other.stack.filter((item) => build.stack.includes(item)).length;
  const start = builds.indexOf(build);
  const distance = (other: Build) =>
    (builds.indexOf(other) - start + builds.length) % builds.length;
  return builds
    .filter((other) => other !== build)
    .sort((left, right) => score(right) - score(left) || distance(left) - distance(right))
    .slice(0, 3);
}

function fact(name: string, value: Markup | string | undefined | false): Markup | false {
  return Boolean(value) && html`<div><dt>${name}</dt><dd>${value || ""}</dd></div>`;
}

function step(build: Build | undefined, label: string, direction: "previous" | "next") {
  return (
    build &&
    html`<a class="${direction}" href="/builds/${build.slug}/" rel="${raw(direction === "next" ? "next" : "prev")}">
          <span>${label}</span>
          <strong>${build.title}</strong>
        </a>`
  );
}

export function buildPage(
  build: Build,
  builds: readonly Build[],
  colors: readonly string[],
): string {
  const index = builds.indexOf(build);
  return shell({
    path: `/builds/${build.slug}/`,
    title: `${build.title} by Pulkit`,
    description: build.description,
    script: "build",
    current: "builds",
    image: build.image,
    body: html`<main id="main" class="page project">
      <header class="plate">
        <h1>${build.title}</h1>
        <p>${build.tagline}</p>
        <div class="keys">
          ${build.live && html`<a class="key dark" href="${build.live}" target="_blank" rel="noopener">${build.liveLabel}</a>`}
          <a class="key${!build.live && " dark"}" href="${build.source}" target="_blank" rel="noopener">See the code</a>
          ${build.video && html`<button type="button" class="key" data-playback>Play recording</button>`}
        </div>
        <dl>
          ${fact("Type", html`<a href="/builds/?shelf=${build.shelf}">${build.type}</a>`)}
          ${fact("Built with", build.stack.join(", "))}
          ${fact("On GitHub since", build.started && monthYear.format(new Date(build.started)))}
          ${fact("Repository", build.repo && html`<a href="${build.source}">${build.repo}</a>`)}
          ${fact("Part of", build.video && html`<a href="/builds/claude-directory/">Claude directory</a>`)}
          ${fact("Licences", build.notices && html`<a href="${build.notices}">Source notices</a>`)}
        </dl>
      </header>
      <div class="sheet">
        <div class="stage" data-stage ${mosaic(index, builds.length)}>
          <img src="${build.image}" width="1280" height="800" alt="${build.title}" fetchpriority="high" />
          ${build.video && html`<video src="${build.video}" muted loop playsinline preload="none" aria-hidden="true"></video>`}
          <canvas aria-hidden="true"></canvas>
        </div>
        <div class="prose">
          ${build.install && html`<div class="install"><code>${build.install}</code><button type="button" data-copy="${build.install}">Copy</button></div>`}
          ${raw(build.body)}
        </div>
      </div>
    </main>
    <section class="page kin">
      <h2>More like this</h2>
      <div class="grid medium">
        ${related(build, builds).map((other) => buildCard(other, builds, colors[builds.indexOf(other)] ?? ""))}
      </div>
    </section>
    <section class="page where">
      <canvas data-strip aria-hidden="true"></canvas>
      <nav class="steps" aria-label="More builds">
        ${step(builds.at(index - 1), "Previous", "previous")}
        ${step(builds.at((index + 1) % builds.length), "Next", "next")}
      </nav>
    </section>
    ${footer}`,
  });
}
