import type { Build } from "../builds.ts";
import { html, type Markup, raw } from "../html.ts";
import { buildCard } from "./builds.ts";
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
    html`<a class="${direction}" href="/builds/${build.slug}/" rel="${raw(direction === "next" ? "next" : "prev")}" data-image="${build.image}">
          <span>${label}</span>
          <strong>${build.title}</strong>
        </a>`
  );
}

export function buildPage(build: Build, builds: readonly Build[]): string {
  const index = builds.indexOf(build);
  return shell({
    path: `/builds/${build.slug}/`,
    title: `${build.title} by Pulkit`,
    description: build.description,
    script: "build",
    current: "builds",
    image: build.image,
    body: html`<main id="main" class="project">
      <div class="stage" data-stage>
        <img src="${build.image}" width="1280" height="800" alt="${build.title}" fetchpriority="high" />
        <canvas aria-hidden="true"${build.video && html` data-video="${build.video}"`}></canvas>
        ${build.video && html`<button type="button" class="playback" data-playback aria-pressed="true">Pause recording</button>`}
      </div>
      <article class="case">
        <header>
          <h1>${build.title}</h1>
          <p>${build.tagline}</p>
          <div class="actions">
            ${build.live && html`<a class="button" href="${build.live}" target="_blank" rel="noopener">${build.liveLabel}</a>`}
            <a class="button${Boolean(build.live) && " quiet"}" href="${build.source}" target="_blank" rel="noopener">See the code</a>
          </div>
        </header>
        <aside>
          <dl>
            ${fact("Type", build.video ? html`<a href="/builds/?shelf=${build.shelf}">${build.type}</a>` : build.type)}
            ${fact("Built with", build.stack.join(", "))}
            ${fact("On GitHub since", build.started && monthYear.format(new Date(build.started)))}
            ${fact("Repository", build.repo && html`<a href="${build.source}">${build.repo}</a>`)}
            ${fact("Part of", build.video && html`<a href="/builds/claude-directory/">Claude directory</a>`)}
            ${fact("Licences", build.notices && html`<a href="${build.notices}">Source notices</a>`)}
          </dl>
        </aside>
        <div class="prose">
          ${build.install && html`<div class="install"><code>${build.install}</code><button type="button" data-copy="${build.install}">Copy</button></div>`}
          ${raw(build.body)}
        </div>
      </article>
      <nav class="steps" aria-label="More builds">
        ${step(builds.at(index - 1), "Previous", "previous")}
        ${step(builds.at((index + 1) % builds.length), "Next", "next")}
      </nav>
      <section class="group kin">
        <h2>More like this</h2>
        <div class="experiments">
          ${related(build, builds).map((other) => buildCard(other))}
        </div>
      </section>
    </main>
    ${footer}`,
  });
}
