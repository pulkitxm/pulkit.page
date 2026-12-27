import { heat } from "../../scripts/lib/heat.ts";
import type { Build } from "../builds.ts";
import { html, type Markup, raw } from "../html.ts";
import { goal, type Usage } from "../lib/usage-schema.ts";
import { footer, shell } from "./shell.ts";

const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const month = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

const making = [
  { slug: "slow-voyage", kind: "Games" },
  { slug: "orbweave", kind: "Browsers" },
  { slug: "edith", kind: "Mac apps" },
  { slug: "quinjet", kind: "Terminal tools" },
  { slug: "kimoyo", kind: "MCP servers" },
  { slug: "pukbot", kind: "Automations" },
] as const;

function shade(amount: number): Markup {
  return raw(`--color: light-dark(${heat(amount, false)}, ${heat(amount, true)})`);
}

function edge(turn: number, radius = 100): string {
  const angle = turn * 2 * Math.PI;
  return `${(Math.sin(angle) * radius).toFixed(2)} ${(-Math.cos(angle) * radius).toFixed(2)}`;
}

function pie({ models }: Usage): Markup {
  const total = models.reduce((sum, { share }) => sum + share, 0);
  let turned = 0;
  const parts = models.map(({ name, share }, index) => {
    const from = turned;
    turned += share / total;
    const rest = index === models.length - 1;
    const amount = 1 - index / (models.length - 1);
    return {
      name,
      share,
      color: rest ? raw("--color: var(--rest)") : shade(amount),
      path: `M0 0L${edge(from)}A100 100 0 ${turned - from > 0.5 ? 1 : 0} 1 ${edge(turned)}Z`,
      push: edge((from + turned) / 2, 5).replace(" ", "px, "),
    };
  });
  return html`<div class="pie" data-share>
          <svg viewBox="-108 -108 216 216" role="img" aria-label="Share of tokens for each model. The list next to it has the same numbers.">
            ${parts.map(({ name, share, color, path, push }, index) => html`<path d="${path}" data-part="${index}" data-say="${name}" data-note="${share}% of all tokens" style="${color}; --push: translate(${push}px)" />`)}
          </svg>
          <ol>
            ${parts.map(({ name, share, color }, index) => html`<li data-part="${index}" style="${color}"><i></i><strong>${name}</strong><span>${share}%</span></li>`)}
          </ol>
        </div>`;
}

function growth({ months }: Usage): Markup {
  const most = Math.max(...months.map(({ billions }) => billions));
  const last = months.at(-1);
  return html`<div class="growth" role="img" aria-label="Tokens for each month, from ${months[0]?.billions} billion in ${month.format(new Date(`${months[0]?.month}-01`))} to ${last?.billions} billion in ${month.format(new Date(`${last?.month}-01`))}">
          ${months.map(({ month: name, billions }) => html`<i style="${raw(`--size: ${((100 * billions) / most).toFixed(1)}%`)}; ${shade(billions / most)}" data-say="${month.format(new Date(`${name}-01`))}" data-note="${billions} billion tokens"></i>`)}
        </div>
        <p class="scale"><span>${month.format(new Date(`${months[0]?.month}-01`))}</span><span>${month.format(new Date(`${last?.month}-01`))}</span></p>`;
}

export function aiPage(usage: Usage, builds: readonly Build[]): string {
  const top = usage.models[0];
  const sum = (list: Usage["months"]) => list.reduce((total, { billions }) => total + billions, 0);
  const recent = Math.round((100 * sum(usage.months.slice(-3))) / sum(usage.months));
  return shell({
    path: "/ai/",
    title: "How Pulkit uses AI",
    description: `${goal.billions} billion tokens, which models they went to, and what came out of it.`,
    script: "letters",
    current: "about",
    preload: ["/tiles.json"],
    body: html`<main id="main" class="ai-page">
      <header class="count-up enter">
        <canvas data-letters="${goal.billions}" data-detail="2" aria-hidden="true"></canvas>
        <h1><span class="sr-only">${goal.billions} </span>billion tokens</h1>
        <p>That is my total with AI agents by the end of 2026. Here is where it went, and how I got here.</p>
      </header>
      <section class="telling enter">
        <h2>It started with Cursor</h2>
        <p>Cursor was my first one. It had the best feel of anything I had tried, and at the time it was also the best deal you could get.</p>
        <h2>Then I followed the plans</h2>
        <p>When the AI labs began to sell subscriptions that gave you far more than you paid for, I moved to Claude. After that I kept going back and forth between Claude and Codex, to whichever one was ahead.</p>
        <h2>Now it is Opus 5.6</h2>
        <p>It is the best model I have ever used. I run more and more agents next to each other, to build things and to make my own workflow as smooth as I can.</p>
      </section>
      <section class="wide-part">
        <div class="telling">
          <h2>Where ${goal.billions} billion tokens went</h2>
          <p>${top?.name} alone did ${top?.share}% of the work.</p>
        </div>
        ${pie(usage)}
      </section>
      <section class="wide-part">
        <div class="telling">
          <h2>Most of it is recent</h2>
          <p>${recent}% of it was in the last three months. I do not type any faster than before. I run more agents.</p>
        </div>
        ${growth(usage)}
      </section>
      <section class="wide-part">
        <div class="telling">
          <h2>What came out of it</h2>
          <p>Things that I used to put off because they were a month of evenings. I build far more now than I did a year ago, and this is only the start of it.</p>
        </div>
        <ul class="making">
          ${making.map(({ slug, kind }) => {
            const build = builds.find((entry) => entry.slug === slug);
            return (
              build &&
              html`<li><a href="${build.path}"><span class="cover" data-picture="${build.path}"><img src="${build.small}" width="720" height="450" alt="" loading="lazy" decoding="async" /></span><small>${kind}</small><strong>${build.title}</strong></a></li>`
            );
          })}
        </ul>
      </section>
      <section class="telling">
        <h2>Use what I built</h2>
        <p>Most of it is open source, and some of it installs with one line.</p>
        <div class="keys"><a class="key dark" href="/tools/">See the tools</a><a class="key" href="/claude-directory/">See the experiments</a></div>
        <p class="fine">Total to ${day.format(new Date(goal.by))}, projected from my count on ${day.format(new Date(usage.counted))}, over all of my tools and accounts.</p>
      </section>
    </main>
    ${footer}`,
  });
}
