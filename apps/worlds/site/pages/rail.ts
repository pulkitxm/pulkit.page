import { html, type Markup, raw } from "../html.ts";
import type { Heading } from "../markdown.ts";
import { minuteTiles } from "./post-rows.ts";

interface Reading {
  title: string;
  address: string;
  minutes: number;
  headings: readonly Heading[];
}

export function readingRail({ title, address, minutes, headings }: Reading): Markup {
  return html`<p class="rail-title" aria-hidden="true"><span>${title}</span></p>
        ${
          headings.length > 0 &&
          html`<nav class="contents" aria-label="On this page">
          <ol>
            ${headings.map(({ id, text, group, level }) => html`<li${level === 3 && raw(' class="deep"')}><a href="#${id}" data-group="${group}">${raw(text)}</a></li>`)}
          </ol>
        </nav>`
        }
        <div class="progress">
          ${minuteTiles(minutes)}
          <small data-read>0% read</small>
        </div>
        <div class="share">
          <a href="https://x.com/intent/post?url=${encodeURIComponent(address)}&amp;text=${encodeURIComponent(title)}" target="_blank" rel="noopener">Share on X</a>
          <button type="button" data-copy="${address}">Copy link</button>
        </div>`;
}
