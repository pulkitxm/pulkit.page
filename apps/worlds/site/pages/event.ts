import { html, type Markup, raw } from "../html.ts";
import type { Entry } from "../library.ts";
import { type Photo, rowsOf, smallPhoto } from "../photos.ts";
import { footer, shell } from "./shell.ts";

const day = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const fewest = 4;

function shape({ width, height }: Photo): number {
  return width / height;
}

function photo(entry: Entry, item: Photo, index: number, share: number): Markup {
  const first = index === 0;
  return html`<a href="${item.path}" data-photo data-width="${item.width}" data-height="${item.height}"${first && html` data-picture="${entry.path}"`} style="${raw(`--shape: ${shape(item).toFixed(3)}`)}"><img src="${item.path}" srcset="${smallPhoto(item.path)} ${Math.min(760, item.width)}w, ${item.path} ${item.width}w" sizes="(width <= 760px) 92vw, ${Math.ceil(share * 100)}vw" width="${item.width}" height="${item.height}" alt="${entry.title}, photo ${index + 1}" ${raw(first ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"')} /></a>`;
}

function row(entry: Entry, items: readonly Photo[]): Markup {
  const total = items.reduce((sum, item) => sum + shape(item), 0);
  return html`<div class="photo-row">${items.map((item) => photo(entry, item, entry.photos.indexOf(item), shape(item) / total))}</div>`;
}

export function eventPage(entry: Entry, entries: readonly Entry[]): string {
  const index = entries.indexOf(entry);
  const newer = entries[index - 1];
  const older = entries[index + 1];
  const [cover, ...others] = entry.photos;
  const split = cover && entry.photos.length >= fewest;
  const words = html`<div class="event-words enter">
        <p class="intro-line"><a href="/events/">Events</a> <time datetime="${entry.date}">${day.format(new Date(entry.date))}</time></p>
        <h1>${entry.title}</h1>
        ${entry.body.trim() ? html`<div class="prose">${raw(entry.body)}</div>` : entry.described && html`<div class="prose"><p>${entry.description}</p></div>`}
      </div>`;
  return shell({
    path: entry.path,
    title: entry.title.length > 55 ? entry.title : `${entry.title} with Pulkit`,
    description: entry.description,
    script: "event",
    current: "about",
    type: "article",
    markdown: true,
    body: html`<main id="main" class="page event">
      ${
        split
          ? html`<div class="event-top${shape(cover) < 1 && " tall"}">${words}<div class="event-cover">${photo(entry, cover, 0, 0.6)}</div></div>
      <div class="photo-rows enter">${rowsOf(others).map((items) => row(entry, items))}</div>`
          : html`${words}<div class="photo-rows">${row(entry, entry.photos)}</div>`
      }
      ${entry.clips.length > 0 && html`<div class="clips">${entry.clips.map((path, at) => html`<video src="${path}" controls playsinline preload="metadata" aria-label="${entry.title}, video ${at + 1}"></video>`)}</div>`}
      <nav class="steps" aria-label="More events">
        ${older && html`<a class="previous" href="${older.path}" rel="prev"><span>Before that</span><strong>${older.title}</strong></a>`}
        ${newer && html`<a class="next" href="${newer.path}" rel="next"><span>After that</span><strong>${newer.title}</strong></a>`}
      </nav>
    </main>
    ${footer}`,
  });
}
