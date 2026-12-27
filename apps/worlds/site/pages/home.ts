import type { z } from "zod";
import type { Build } from "../builds.ts";
import { html } from "../html.ts";
import type { activitySchema } from "../lib/activity-schema.ts";
import { origin } from "../lib/origin.ts";
import { goal } from "../lib/usage-schema.ts";
import type { Post } from "../posts.ts";
import { postRows } from "./post-rows.ts";
import { person, shell } from "./shell.ts";

const featured = ["slow-voyage", "edith", "hinge", "quinjet", "surfers"];

export function homePage(
  builds: readonly Build[],
  posts: readonly Post[],
  activity: z.infer<typeof activitySchema>,
): string {
  const openings = featured.map((slug) => {
    const build = builds.find((entry) => entry.slug === slug);
    if (!build) {
      throw new Error(`The home page features a missing build: ${slug}`);
    }
    return build;
  });
  const count = (value: number) => value.toLocaleString("en-US");
  const total = activity.days.reduce((sum, day) => sum + day, 0);
  return shell({
    path: "/",
    title: "Pulkit",
    description:
      "Pulkit is an engineer who builds developer tools, Mac apps, games and interfaces, and gives most of them away.",
    script: "home",
    data: {
      "@graph": [{ "@type": "WebSite", name: "Pulkit", url: `${origin}/` }, person],
    },
    layout: "home",
    preload: ["/tiles.json"],
    body: html`<main id="main">
      <canvas class="field" aria-hidden="true"></canvas>
      <canvas class="dots" aria-hidden="true"></canvas>
      <section class="scene hero on" data-scene="name">
        <div class="pin">
          <h1 class="sr-only">Pulkit</h1>
          <div class="slot" data-slot></div>
          <div class="intro enter">
            <p>I build developer tools, Mac apps, games and interfaces. Every tile here is one of them, and the newest ones stand out most. <span class="with-mouse">Point at one to see what it is.</span><span class="with-touch">Tap one to open it.</span></p>
            <div class="keys">
              <a class="key dark" href="/builds/">See all ${builds.length} builds</a>
              <a class="key" href="/writing/">Read the posts</a>
            </div>
          </div>
        </div>
      </section>
      ${openings.map(
        (
          build,
        ) => html`<section class="scene opening" data-scene="feature" data-open="${build.path}">
        <div class="pin">
          <a class="slot" href="${build.path}" data-picture="${build.path}" data-source="${build.image}" aria-label="${build.title}" tabindex="-1"><img src="${build.small}" width="1280" height="800" alt="" loading="lazy" decoding="async" /></a>
          <div class="about-it">
            <h2 data-title="${build.path}">${build.title}</h2>
            <p>${build.tagline}.</p>
            <a class="key dark" href="${build.path}">How it works</a>
          </div>
        </div>
      </section>`,
      )}
      <section class="scene activity" data-scene="activity">
        <div class="pin">
          <div class="told" data-hole>
            <h2>${count(total)} contributions in a year</h2>
            <p>One pixel for each, in the order I made them. The busier the day, the stronger the pixel.</p>
            <dl>
              <div><dt>Commits</dt><dd>${count(activity.commits)}</dd></div>
              <div><dt>Pull requests</dt><dd>${count(activity.pullRequests)}</dd></div>
              <div><dt>Public repositories</dt><dd>${count(activity.repositories)}</dd></div>
            </dl>
            <a class="key dark" href="https://github.com/pulkitxm" target="_blank" rel="noopener">See it on GitHub</a>
          </div>
        </div>
      </section>
      <section class="scene hero" data-scene="tokens">
        <div class="pin">
          <div class="slot" data-slot></div>
          <div class="intro">
            <div>
              <h2>${goal.billions} billion tokens</h2>
              <p>That is how much I have put through AI agents by the end of 2026. I wrote down which models did the work, and what came out of it.</p>
            </div>
            <div class="keys"><a class="key dark" href="/ai/">See where they went</a></div>
          </div>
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
      <section class="scene handle" id="end" data-scene="handle">
        <div class="pin">
          <div class="words">
            <h2>On X there is one more u</h2>
            <p>I post new builds there as I finish them.</p>
            <a class="key dark" href="https://x.com/puulkit" target="_blank" rel="noopener">Follow @puulkit</a>
          </div>
          <div class="slot" data-slot></div>
          <div class="words last">
            <p>The next tile is still empty. Got an idea for it?</p>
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
