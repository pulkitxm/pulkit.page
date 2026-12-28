import { html, type Markup, raw } from "../html.ts";
import type { Entry } from "../library.ts";
import { type Photo, rowsOf, smallPhoto, tinyPhoto, wallPhoto } from "../photos.ts";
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

function photo(entry: Entry, item: Photo, index: number, share: number, loading: string): Markup {
  return html`<a href="${item.path}" data-photo data-width="${item.width}" data-height="${item.height}" style="${raw(`--shape: ${shape(item).toFixed(3)}`)}"><img src="${item.path}" srcset="${wallPhoto(item.path)} ${Math.min(360, item.width)}w, ${tinyPhoto(item.path)} ${Math.min(540, item.width)}w, ${smallPhoto(item.path)} ${Math.min(840, item.width)}w, ${item.path} ${item.width}w" sizes="(width <= 700px) ${Math.ceil(shape(item) * 230)}px, ${Math.ceil(share * 100)}vw" width="${item.width}" height="${item.height}" alt="${entry.title}, photo ${index + 1}" ${raw(loading)} /></a>`;
}

function row(entry: Entry, items: readonly Photo[], first: boolean): Markup {
  const widest = items.toSorted((left, right) => shape(right) - shape(left))[0];
  const total = items.reduce((sum, item) => sum + shape(item), 0);
  const loading = (item: Photo) => {
    if (!first) {
      return 'loading="lazy" decoding="async" fetchpriority="low"';
    }
    return item === widest ? 'fetchpriority="high"' : 'decoding="async"';
  };
  return html`<div class="photo-row">${items.map((item) => photo(entry, item, entry.photos.indexOf(item), shape(item) / total, loading(item)))}</div>`;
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
      <div class="photo-rows">${rowsOf(photos).map((items, at) => row(entry, items, at === 0))}</div>
      ${entry.clips.length > 0 && html`<div class="clips">${entry.clips.map((path, at) => html`<video src="${path}" controls playsinline preload="metadata" aria-label="${entry.title}, video ${at + 1}"></video>`)}</div>`}
      <nav class="steps" aria-label="More events">
        ${step(entries[index + 1], "Before that", "previous")}
        ${step(entries[index - 1], "After that", "next")}
      </nav>
    </main>
    ${footer}`,
  });
}
