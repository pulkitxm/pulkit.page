import { html, type Markup, raw } from "../html.ts";
import type { Entry } from "../library.ts";
import { resume, smallPhoto } from "../photos.ts";
import { frame, shell } from "./shell.ts";

const day = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const articleStyles = '<link rel="stylesheet" href="/writing.css" />';

function article(entry: Entry, name = ""): Markup {
  return html`<article class="article ${name}">${raw(entry.body)}</article>`;
}

function headOf(entry: Entry): string {
  return `${articleStyles}${entry.head}`;
}

export function experiencePage(entries: readonly Entry[]): string {
  return shell({
    path: "/exp/",
    title: "Where Pulkit has worked",
    description: "Teams Pulkit has worked with, and what he built for each of them.",
    current: "about",
    body: frame({
      title: "Experience",
      intro:
        "The teams I have worked with, newest first. Each page says what I built, what broke and what I learned.",
      actions: html`<a class="key dark" href="/work-with-me/">Work with me</a><a class="key" href="/resume/">Résumé</a>`,
      content: html`<ol class="jobs">
          ${entries.map(
            (entry) => html`<li><a href="${entry.path}">
            <span class="job-words">
              <small>${entry.period ?? ""}</small>
              <strong>${entry.title}</strong>
              <span class="role">${entry.role ?? ""}</span>
              <span class="tagline">${entry.description}</span>
            </span>
            ${entry.priorityImage && html`<span class="job-picture" data-picture="${entry.path}"><img src="${entry.priorityImage}" alt="" loading="lazy" decoding="async" /></span>`}
          </a></li>`,
          )}
        </ol>`,
    }),
  });
}

export function eventsPage(entries: readonly Entry[]): string {
  return shell({
    path: "/events/",
    title: "Events with Pulkit",
    description: "Hackathons, contests, talks and meetups that Pulkit has been to or organised.",
    current: "about",
    body: frame({
      title: "Events",
      intro:
        "Hackathons, contests, talks and a lot of free pizza. Every photo opens the rest of that day.",
      content: html`<ul class="photo-wall">
          ${entries.map(
            (entry) => html`<li><a href="${entry.path}">
            <span class="wall-photo" data-picture="${entry.path}"><img src="${entry.cover ? smallPhoto(entry.cover) : ""}" alt="" loading="lazy" decoding="async" /></span>
            <strong>${entry.title}</strong>
            <time datetime="${entry.date}">${day.format(new Date(entry.date))}</time>
          </a></li>`,
          )}
        </ul>`,
    }),
  });
}

export function jobPage(entry: Entry): string {
  return shell({
    path: entry.path,
    title: `Pulkit at ${entry.title}`,
    description: entry.description,
    current: "about",
    type: "article",
    markdown: true,
    head: headOf(entry),
    body: frame({
      split: true,
      title: entry.title,
      intro: html`<span>${entry.role ?? ""}</span> <span>${entry.period ?? ""}</span> <a href="/exp/">All experience</a>`,
      actions: entry.links?.[0]
        ? html`<a class="key" href="${entry.links[0]}" target="_blank" rel="noopener">Visit the site</a>`
        : false,
      content: html`${entry.priorityImage && html`<div class="lead-photo" data-picture="${entry.path}"><img src="${entry.priorityImage}" alt="${entry.title}" fetchpriority="high" /></div>`}
        ${article(entry)}`,
    }),
  });
}

const opening = /^\s*<p[^>]*>([\s\S]*?)<\/p>/;

const actions: Readonly<Record<string, Markup>> = {
  "/work-with-me/": html`<a class="key dark" href="https://cal.com/pulkitxm" target="_blank" rel="noopener">Book a call</a><a class="key" href="mailto:me@pulkit.page">Email me</a>`,
  "/resume/": html`<a class="key dark" href="${resume.file}" download>Download the PDF</a><a class="key" href="/exp/">Experience</a>`,
};

export function documentPage(entry: Entry): string {
  const first = opening.exec(entry.body)?.[1];
  const sheet = entry.path === "/resume/";
  return shell({
    path: entry.path,
    title: `${entry.title}, Pulkit`,
    description: entry.description,
    current: "about",
    markdown: true,
    head: headOf(entry),
    body: frame({
      split: true,
      title: entry.title,
      intro: first && !sheet ? raw(first) : entry.description,
      actions: actions[entry.path],
      content: sheet
        ? html`<a class="sheet" href="${resume.file}" aria-label="Open the résumé as a PDF"><img src="${resume.picture}" width="${resume.width}" height="${resume.height}" alt="The résumé, one page" fetchpriority="high" /></a>`
        : article({ ...entry, body: entry.body.replace(opening, "") }, entry.path.slice(1, -1)),
    }),
  });
}
