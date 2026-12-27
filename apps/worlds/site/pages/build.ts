import { type Build, directoryPath } from "../builds.ts";
import { html, type Markup, raw } from "../html.ts";
import { origin } from "../lib/origin.ts";
import { isExperiment } from "./builds.ts";
import { buildCard, picture, type Shown } from "./card.ts";
import { footer, person, shell } from "./shell.ts";

const monthYear = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function related(build: Shown, builds: readonly Shown[]): Shown[] {
  const score = (other: Build) =>
    Number(other.shelf === build.shelf) * 3 +
    Number(isExperiment(other) === isExperiment(build)) * 2 +
    other.stack.filter((item) => build.stack.includes(item)).length;
  const start = builds.indexOf(build);
  const distance = (other: Shown) =>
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
    html`<a class="${direction}" href="${build.path}" rel="${raw(direction === "next" ? "next" : "prev")}">
          <span>${label}</span>
          <strong>${build.title}</strong>
        </a>`
  );
}

export function buildPage(build: Shown, builds: readonly Shown[]): string {
  const experiment = isExperiment(build);
  const family = builds.filter((other) => isExperiment(other) === experiment);
  const index = family.indexOf(build);
  const outside = build.live?.startsWith("http");
  return shell({
    path: build.path,
    title: `${build.title} by Pulkit`,
    description: build.description,
    script: "build",
    data: {
      "@type": experiment ? "CreativeWork" : "SoftwareSourceCode",
      name: build.title,
      description: build.description,
      url: `${origin}${build.path}`,
      image: `${origin}${build.image}`,
      author: person,
      ...(build.source && !experiment && { codeRepository: build.source }),
      ...(build.started && { dateCreated: build.started }),
    },
    current: "builds",
    body: html`<main id="main" class="build-page">
      <header class="banner">
        <canvas aria-hidden="true"></canvas>
        <div class="stage" data-picture="${build.path}" data-source="${build.image}">
          ${picture(build, "(width <= 1000px) 116vw, 1280px", true, build.title)}
          ${build.video && html`<video src="${build.video}" muted loop playsinline preload="none" aria-hidden="true"></video>`}
        </div>
        <div class="banner-words">
          <div>
            <h1>${build.title}</h1>
            <p>${build.tagline}</p>
          </div>
          <div class="keys">
            ${build.live && html`<a class="key dark" href="${build.live}"${outside && raw(' target="_blank" rel="noopener"')}>${build.liveLabel}</a>`}
            <a class="key${!build.live && " dark"}" href="${build.source}" target="_blank" rel="noopener">See the code</a>
            ${build.video && html`<button type="button" class="key" data-playback>Play recording</button>`}
          </div>
        </div>
      </header>
      <dl class="facts enter">
        ${fact("Type", html`<a href="${experiment ? `${directoryPath}?kind=${build.group}` : `/builds/?kind=${build.shelf}`}">${build.type}</a>`)}
        ${build.stack.length > 0 && fact("Built with", html`${build.stack.map((item) => html`<a href="/builds/?q=${encodeURIComponent(item)}">${item}</a> `)}`)}
        ${fact("Started", build.started && monthYear.format(new Date(build.started)))}
        ${fact("Stars", build.stars ? build.stars.toLocaleString("en-US") : false)}
        ${fact("Repository", build.repo && html`<a href="${build.source}" target="_blank" rel="noopener">${build.repo}</a>`)}
        ${fact("Licences", build.notices && html`<a href="${build.notices}">Source notices</a>`)}
      </dl>
      <div class="prose enter">
        ${build.install && html`<div class="install"><code>${build.install}</code><button type="button" data-copy="${build.install}">Copy</button></div>`}
        ${raw(build.body)}
      </div>
      <section class="more">
        <h2>More like this</h2>
        <div class="grid">
          ${related(build, builds).map((other) => buildCard(other))}
        </div>
        <canvas data-strip aria-hidden="true"></canvas>
        <nav class="steps" aria-label="More builds">
          ${step(family.at(index - 1), "Previous", "previous")}
          ${step(family.at((index + 1) % family.length), "Next", "next")}
        </nav>
      </section>
    </main>
    ${footer}`,
  });
}
