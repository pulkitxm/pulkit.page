import type { Build } from "../builds.ts";
import { html, type Markup, raw } from "../html.ts";
import type { Post } from "../posts.ts";
import { postRows } from "./post-rows.ts";
import { arrow, shell } from "./shell.ts";

const worlds = ["edith", "claude-directory", "quinjet", "hinge", "orbweave", "kimoyo"];
const shoreline = ["edith", "orbweave", "quinjet", "claude-directory", "kimoyo", "hinge"];
const carousel = [
  "edith",
  "slow-voyage",
  "claude-directory",
  "quinjet",
  "surfers",
  "hinge",
  "liquid-metal-foundry",
  "kimoyo",
  "sidi-bou-said-3d-walk",
  "orbit",
  "orbweave",
  "vaporwave-outrun-design-system",
];

function rising(text: string): Markup {
  return html`${text.split(" ").map((word) => html`<span><b>${word}</b></span> `)}`;
}

export function homePage(builds: readonly Build[], posts: readonly Post[]): string {
  const pick = (slugs: readonly string[]) =>
    slugs.map((slug) => {
      const build = builds.find((entry) => entry.slug === slug);
      if (!build) {
        throw new Error(`The home page features a missing build: ${slug}`);
      }
      return build;
    });
  const title = ({ title: name, tagline }: Build, tag: "span" | "i") =>
    html`${name}${raw(`<${tag}>`)}${tagline}${raw(`</${tag}>`)}`;
  return shell({
    path: "/",
    title: "Pulkit",
    description:
      "Pulkit is a founding engineer in New Delhi who builds developer tools, games and interfaces.",
    script: "home",
    layout: "home",
    image: "/assets/builds/edith.webp",
    body: html`<main id="main">
      <section class="scene hero" id="hero">
        <canvas aria-hidden="true"></canvas>
        <h1>Pulkit</h1>
        <p class="lede">Founding engineer in New Delhi. I build tools for developers, and every project gets its own small world.</p>
        <div class="actions">
          <a class="button" href="/builds/">See the builds</a>
          <a class="button quiet" href="#contact">Work with me</a>
        </div>
        <div class="captions">
          ${pick(worlds).map((build) => html`<a href="/builds/${build.slug}/" data-world="${build.slug}">${title(build, "span")}</a>`)}
        </div>
        <div class="picks" role="group" aria-label="Worlds">
          ${pick(worlds).map((build) => html`<button type="button" data-pick="${build.slug}" aria-label="Show ${build.title}"></button>`)}
        </div>
      </section>
      <section class="scene builds" id="builds">
        <canvas aria-hidden="true"></canvas>
        <div class="words" data-reveal>
          <h2 class="rise">${rising("Spin through my builds")}</h2>
          <a class="button after" href="/builds/">Open all ${builds.length}</a>
        </div>
        <nav class="ring" aria-label="Featured builds">
          ${pick(carousel).map((build) => html`<a href="/builds/${build.slug}/" data-image="${build.image}"><span>${title(build, "i")}</span></a>`)}
        </nav>
      </section>
      <section class="notes" id="notes" data-reveal>
        <div class="notes-head">
          <h2 class="rise">${rising("Then I write it down")}</h2>
          <a class="more-link after" href="/writing/">All ${posts.length} posts ${arrow}</a>
        </div>
        ${postRows(posts.slice(0, 5))}
      </section>
      <section class="scene posts" id="posts" data-reveal>
        <canvas aria-hidden="true"></canvas>
        <div class="words">
          <h2 class="rise">${rising("It all lands on X first")}</h2>
          <p class="after">Each tile is one of my interface experiments.<span class="pointer-note"> Move your cursor through them.</span></p>
          <a class="button after" href="https://x.com/puulkit" target="_blank" rel="noopener">Follow @puulkit</a>
        </div>
      </section>
      <section class="scene finale" id="contact">
        <canvas aria-hidden="true"></canvas>
        <div class="words" data-reveal>
          <h2 class="rise">${rising("What should we build next?")}</h2>
          <div class="reach after">
            <a href="https://x.com/puulkit" target="_blank" rel="noopener">Message me on X</a>
            <a href="mailto:me@pulkit.page">me@pulkit.page</a>
            <a href="https://cal.com/pulkitxm" target="_blank" rel="noopener">Book a call</a>
          </div>
        </div>
        <nav class="archipelago" aria-label="Project worlds">
          ${pick(shoreline).map((build) => html`<a href="/builds/${build.slug}/" data-world="${build.slug}"><span>${title(build, "i")}</span></a>`)}
        </nav>
      </section>
    </main>`,
  });
}
