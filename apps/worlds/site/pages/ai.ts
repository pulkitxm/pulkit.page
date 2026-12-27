import { heat } from "../../scripts/lib/heat.ts";
import type { Build } from "../builds.ts";
import { html, type Markup, raw } from "../html.ts";
import { goal, type Usage } from "../lib/usage-schema.ts";
import { starred } from "./card.ts";
import { footer, shell } from "./shell.ts";

const month = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

const making = [
  { slug: "slow-voyage", kind: "Games" },
  { slug: "orbweave", kind: "Browsers" },
  { slug: "edith", kind: "Mac apps" },
  { slug: "quinjet", kind: "Terminal tools" },
  { slug: "kimoyo", kind: "MCP servers" },
  { slug: "pukbot", kind: "Automations" },
] as const;

function shade(strength: number): Markup {
  return raw(`--color: light-dark(${heat(strength, false)}, ${heat(strength, true)})`);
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
    return {
      name,
      share,
      color: rest ? raw("--color: var(--rest)") : shade(1 - index / (models.length - 1)),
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

const firstTile = 0.01;

function amount(billions: number): string {
  if (billions < 1) {
    return `${Math.round(billions * 1000)} million`;
  }
  return `${billions < 10 ? billions.toFixed(1).replace(".0", "") : Math.round(billions)} billion`;
}

function nameOf(entry: Usage["months"][number] | undefined): string {
  return month.format(new Date(`${entry?.month}-01`));
}

function growth({ months }: Usage): Markup {
  const tilesOf = (billions: number) => Math.max(1, Math.round(Math.log2(billions / firstTile)));
  const rows = Math.max(...months.map(({ billions }) => tilesOf(billions)));
  const labelled = new Set([
    0,
    months.findIndex(({ billions }) => billions >= 1),
    months.findIndex(({ billions }) => billions >= 10),
    months.length - 1,
  ]);
  return html`<ol class="growth">
          ${months.map(
            (
              entry,
              index,
            ) => html`<li data-say="${nameOf(entry)}" data-note="${amount(entry.billions)} tokens">
              <span${!labelled.has(index) && raw(' class="sr-only"')}><span class="sr-only">${nameOf(entry)}: </span>${amount(entry.billions)}</span>
              ${Array.from({ length: tilesOf(entry.billions) }, (_, row) => html`<i style="${shade(0.2 + (0.8 * (row + 1)) / rows)}"></i>`).reverse()}
            </li>`,
          )}
        </ol>
        <p class="scale"><span>${nameOf(months[0])}</span><span>${nameOf(months.at(-1))}</span></p>`;
}

export function aiPage(usage: Usage, builds: readonly Build[]): string {
  const stars = builds.find((build) => build.slug === "claude-directory")?.stars;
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
        <p>My total with AI agents by the end of 2026.</p>
      </header>
      <section class="telling enter">
        <p>Cursor came first. It had the best feel of anything I had tried, and at the time it was also the best deal you could get. Then the AI labs began to sell subscriptions that gave you far more than you paid for, so I moved to Claude, and for a while I went back and forth between Claude and Codex, to whichever one was ahead.</p>
        <p>Now it is Opus 5.6, the best model I have ever used. I run more and more agents next to each other, and part of the work is making that smoother: automations, MCP servers that give agents real tools, and <a href="/projects/orbweave/">a browser</a> that they can drive.</p>
      </section>
      <section class="wide-part">
        <div class="telling">
          <h2 id="where-they-went">Where ${goal.billions} billion tokens went</h2>
        </div>
        ${pie(usage)}
        <div class="telling">
          <p>I do not type any faster than I did in 2025. I run more agents.</p>
        </div>
        ${growth(usage)}
      </section>
      <section class="wide-part">
        <div class="telling">
          <h2 id="what-came-out-of-it">What came out of it</h2>
          <p>Games, browsers, Mac apps, command line tools and MCP servers. Many of them are things that I used to put off, because each was a month of evenings. I build far more now than I did a year ago, and this is only the start of it.</p>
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
        <div class="telling">
          <p>Most of it is open source. Some of it <a href="/tools/">installs with one line</a>, and the interface experiments are in the <a href="/claude-directory/">Claude directory</a>${stars && `, which has ${starred(stars)} on GitHub`}.</p>
        </div>
      </section>
    </main>
    ${footer}`,
  });
}
