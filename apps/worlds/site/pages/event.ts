import { html, type Markup, raw } from "../html.ts";
import type { Entry } from "../library.ts";
import { type Photo, rowsOf, smallPhoto } from "../photos.ts";
import { bannerPicture, opening, step } from "./opening.ts";
import { footer, shell } from "./shell.ts";

const day = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function shape({ width, height }: Photo): number {
  return width / height;
}

function photo(entry: Entry, item: Photo, index: number, share: number): Markup {
  return html`<a href="${item.path}" data-photo data-width="${item.width}" data-height="${item.height}" style="${raw(`--shape: ${shape(item).toFixed(3)}`)}"><img src="${item.path}" srcset="${smallPhoto(item.path)} ${Math.min(760, item.width)}w, ${item.path} ${item.width}w" sizes="(width <= 760px) 92vw, ${Math.ceil(share * 100)}vw" width="${item.width}" height="${item.height}" alt="${entry.title}, photo ${index + 1}" loading="lazy" decoding="async" /></a>`;
}

function row(entry: Entry, items: readonly Photo[]): Markup {
  const total = items.reduce((sum, item) => sum + shape(item), 0);
  return html`<div class="photo-row">${items.map((item) => photo(entry, item, entry.photos.indexOf(item), shape(item) / total))}</div>`;
}

export function eventPage(entry: Entry, entries: readonly Entry[]): string {
  const index = entries.indexOf(entry);
  const photos = entry.photos.toSorted(
    (left, right) => Number(left.path === entry.banner) - Number(right.path === entry.banner),
  );
  return shell({
    path: entry.path,
    title: entry.title.length > 55 ? entry.title : `${entry.title} with Pulkit`,
    description: entry.description,
    script: "build",
    current: "about",
    type: "article",
    markdown: true,
    body: html`<main id="main" class="build-page event">
      ${opening({
        path: entry.path,
        title: entry.title,
        line: html`<time datetime="${entry.date}">${day.format(new Date(entry.date))}</time>`,
        ...bannerPicture(entry.banner, entry.title),
      })}
      ${entry.body.trim() ? html`<div class="prose enter">${raw(entry.body)}</div>` : entry.described && html`<div class="prose enter"><p>${entry.description}</p></div>`}
      <div class="photo-rows">${rowsOf(photos).map((items) => row(entry, items))}</div>
      ${entry.clips.length > 0 && html`<div class="clips">${entry.clips.map((path, at) => html`<video src="${path}" controls playsinline preload="metadata" aria-label="${entry.title}, video ${at + 1}"></video>`)}</div>`}
      <nav class="steps" aria-label="More events">
        ${step(entries[index + 1], "Before that", "previous")}
        ${step(entries[index - 1], "After that", "next")}
      </nav>
    </main>
    ${footer}`,
  });
}
