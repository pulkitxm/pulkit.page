import { type Build, shelves } from "../builds.ts";
import { html } from "../html.ts";
import type { Post } from "../posts.ts";
import { postRows } from "./post-rows.ts";
import { shell } from "./shell.ts";

const featured = ["edith", "quinjet", "slow-voyage", "hinge"];

export function homePage(builds: readonly Build[], posts: readonly Post[]): string {
  const openings = featured.map((slug) => {
    const build = builds.find((entry) => entry.slug === slug);
    if (!build) {
      throw new Error(`The home page features a missing build: ${slug}`);
    }
    return build;
  });
  const piles = [
    ...shelves.map(({ id, label }) => ({
      id: id as string,
      label: label as string,
      href: `/builds/?shelf=${id}`,
      count: builds.filter((build) => build.shelf === id).length,
    })),
    { id: "writing", label: "Writing", href: "/writing/", count: posts.length },
  ].sort((left, right) => right.count - left.count);
  const most = piles[0]?.count ?? 1;
  return shell({
    path: "/",
    title: "Pulkit",
    description:
      "Pulkit is a founding engineer in New Delhi who builds developer tools, games and interfaces.",
    script: "home",
    layout: "home",
    image: "/assets/builds/edith.webp",
    body: html`<main id="main">
      <canvas class="field" aria-hidden="true"></canvas>
      <section class="scene hero" data-scene="name">
        <div class="pin">
          <h1 class="sr-only">Pulkit</h1>
          <div class="slot" data-slot></div>
          <div class="intro">
            <p>Founding engineer in New Delhi. Every tile here is something I made: ${builds.length} builds and ${posts.length} posts. <span class="with-mouse">Point at one to see what it is.</span><span class="with-touch">Tap one to open it.</span></p>
            <div class="keys">
              <a class="key dark" href="/builds/">See all builds</a>
              <a class="key" href="/writing/">Read the posts</a>
            </div>
          </div>
        </div>
      </section>
      ${openings.map(
        (
          build,
        ) => html`<section class="scene opening" data-scene="feature" data-open="/builds/${build.slug}/">
        <div class="pin">
          <a class="slot" data-slot href="/builds/${build.slug}/" aria-label="${build.title}" tabindex="-1"></a>
          <div class="about-it">
            <h2>${build.title}</h2>
            <p>${build.tagline}.</p>
            <a class="key dark" href="/builds/${build.slug}/">How it works</a>
          </div>
        </div>
      </section>`,
      )}
      <section class="scene kinds" data-scene="kinds">
        <div class="pin">
          <h2>Sorted by kind, it is mostly ${piles[0]?.label.toLowerCase()}</h2>
          <ul>
            ${piles.map((pile) => html`<li><a href="${pile.href}"><span>${pile.label}</span> <b>${pile.count}</b></a><i data-pile="${pile.id}" data-most="${most}"></i></li>`)}
          </ul>
        </div>
      </section>
      <section class="scene notes" data-scene="notes">
        <div class="pin">
          <div class="heading">
            <h2>Latest writing</h2>
            <a class="key" href="/writing/">All ${posts.length} posts</a>
          </div>
          ${postRows(posts.slice(0, 5), true)}
        </div>
      </section>
      <section class="scene handle" data-scene="handle">
        <div class="pin">
          <div class="words">
            <h2>On X there is one more u</h2>
            <p>I post new builds there as I finish them.</p>
            <a class="key dark" href="https://x.com/puulkit" target="_blank" rel="noopener">Follow @puulkit</a>
          </div>
          <div class="slot" data-slot></div>
          <div class="words last">
            <p>The last tile is still empty. Got an idea for it?</p>
            <div class="keys">
              <a class="key" href="mailto:me@pulkit.page">me@pulkit.page</a>
              <a class="key" href="https://cal.com/pulkitxm" target="_blank" rel="noopener">Book a call</a>
            </div>
          </div>
        </div>
      </section>
    </main>`,
  });
}
