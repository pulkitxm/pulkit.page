import { type Build, directoryPath, isExperiment } from "../builds.ts";
import { html, raw } from "../html.ts";
import { origin } from "../lib/origin.ts";
import { rounded } from "../lib/round.ts";
import { buildCard, picture, type Shown } from "./card.ts";
import { fact, opening, step } from "./opening.ts";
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
    preload: ["/tiles.json"],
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
      ${opening({
        path: build.path,
        title: build.title,
        line: build.tagline,
        image: build.image,
        picture: html`${picture(build, "(width <= 1000px) 116vw, 1280px", true, build.title)}
          ${build.video && html`<video src="${build.video}" muted loop playsinline preload="none" aria-hidden="true"></video>`}`,
        keys: html`${build.live && html`<a class="key dark" href="${build.live}"${outside && raw(' target="_blank" rel="noopener"')}>${build.liveLabel}</a>`}
            <a class="key${!build.live && " dark"}" href="${build.source}" target="_blank" rel="noopener">See the code</a>
            ${build.video && html`<button type="button" class="key" data-playback>Play recording</button>`}`,
      })}
      <dl class="facts enter">
        ${fact("Type", html`<a href="${experiment ? `${directoryPath}?kind=${build.group}` : `/projects?kind=${build.shelf}`}">${build.type}</a>`)}
        ${build.stack.length > 0 && fact("Built with", html`${build.stack.map((item) => html`<a href="/projects?q=${encodeURIComponent(item)}">${item}</a> `)}`)}
        ${fact("Started", build.started && monthYear.format(new Date(build.started)))}
        ${fact("Stars", build.stars ? rounded(build.stars) : undefined)}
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
        <nav class="steps" aria-label="More projects">
          ${step(family.at(index - 1), "Previous", "previous")}
          ${step(family.at((index + 1) % family.length), "Next", "next")}
        </nav>
      </section>
    </main>
    ${footer}`,
  });
}
