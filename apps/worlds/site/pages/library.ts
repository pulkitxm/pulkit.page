import { html, type Markup, raw } from "../html.ts";
import type { Entry } from "../library.ts";
import { outline } from "../markdown.ts";
import { bannerOf, resume, smallPhoto, wallPicture } from "../photos.ts";
import { minutes } from "../posts.ts";
import { bannerPicture, fact, opening, pageSteps, sizedPicture, step } from "./opening.ts";
import { readingRail } from "./rail.ts";
import { footer, frame, shell } from "./shell.ts";

const day = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const loading = (visible: boolean) =>
  raw(visible ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"');
const profileNames: Readonly<Record<string, string>> = {
  "github.com": "GitHub",
  "instagram.com": "Instagram",
  "linkedin.com": "LinkedIn",
  "x.com": "X",
  "youtube.com": "YouTube",
};
const articleStyles = '<link rel="stylesheet" href="/writing.css" />';

function article(entry: Entry, name = ""): Markup {
  return html`<article class="article ${name}">${raw(entry.body)}</article>`;
}

function headOf(entry: Entry): string {
  return `${articleStyles}${entry.head}`;
}

export function experiencePage(entries: readonly Entry[]): string {
  return shell({
    path: "/exp",
    markdown: true,
    title: "Where Pulkit has worked",
    description: "Teams Pulkit has worked with, and what he built for each of them.",
    current: "about",
    body: frame({
      title: "Experience",
      intro: "The teams I have worked with, newest first.",
      actions: html`<a class="key dark" href="/work-with-me">Work with me</a><a class="key" href="/resume">Résumé</a>`,
      content: html`<ol class="jobs">
          ${entries.map(
            (entry, index) => html`<li><a href="${entry.path}">
            <span class="job-words">
              <small>${entry.period ?? ""}</small>
              <strong>${entry.title}</strong>
              <span class="role">${entry.role ?? ""}</span>
              <span class="tagline">${entry.description}</span>
            </span>
            ${entry.banner && html`<span class="job-picture" data-picture="${entry.path}"><img src="${bannerOf(entry.banner).image}" srcset="${bannerOf(entry.banner).small} 840w, ${bannerOf(entry.banner).image} 1280w" sizes="(width <= 700px) 92vw, 440px" width="1280" height="800" alt="" ${loading(index === 0)} /></span>`}
          </a></li>`,
          )}
        </ol>
        ${pageSteps("/exp")}`,
    }),
  });
}

export function eventsPage(entries: readonly Entry[]): string {
  const columnTops = [2, 3].flatMap((columns) =>
    Array.from({ length: columns }, (_, column) => Math.floor((entries.length * column) / columns)),
  );
  const firstScreen = new Set(columnTops.flatMap((top) => [top, top + 1]));
  return shell({
    path: "/events",
    markdown: true,
    title: "Events with Pulkit",
    description: "Hackathons, contests, talks and meetups that Pulkit has been to or organised.",
    current: "about",
    body: frame({
      title: "Events",
      intro: "Hackathons, contests, talks and a lot of free pizza.",
      content: html`<ul class="photo-wall">
          ${entries.map(
            (entry, index) => html`<li><a href="${entry.path}">
            <span class="wall-photo" data-picture="${entry.path}"><img ${entry.cover && wallPicture(entry.cover, "(width <= 700px) 46vw, 380px")} alt="" ${firstScreen.has(index) ? "" : loading(false)} /></span>
            <strong>${entry.title}</strong>
            <time datetime="${entry.date}">${day.format(new Date(entry.date))}</time>
          </a></li>`,
          )}
        </ul>
        ${pageSteps("/events")}`,
    }),
  });
}

export function jobPage(entry: Entry, entries: readonly Entry[]): string {
  const index = entries.indexOf(entry);
  const [site, ...profiles] = entry.links ?? [];
  return shell({
    path: entry.path,
    title: `Pulkit at ${entry.title}`,
    description: entry.description,
    script: "job",
    current: "about",
    type: "article",
    markdown: true,
    head: headOf(entry),
    body: html`<main id="main" class="build-page">
      ${opening({
        path: entry.path,
        title: entry.title,
        line: entry.role,
        ...bannerPicture(entry.banner, entry.title),
        keys:
          site &&
          html`<a class="key dark" href="${site}" target="_blank" rel="noopener">Visit the site</a>`,
      })}
      <dl class="facts enter">
        ${fact("When", entry.period)}
        ${fact("Elsewhere", profiles.length > 0 && html`${profiles.map((link) => html`<a href="${link}" target="_blank" rel="noopener">${profileName(link)}</a> `)}`)}
        ${fact("More", html`<a href="/exp">All experience</a>`)}
      </dl>
      <div class="reading railed">
        <aside class="rail enter">${readingRail({
          title: entry.title,
          address: `https://pulkit.page${entry.path}`,
          minutes: minutes(entry.text),
          headings: outline(entry.body),
        })}</aside>
        ${article(entry, "enter")}
      </div>
      <nav class="steps" aria-label="More experience">
        ${step(entries[index + 1], "Before that", "previous")}
        ${step(entries[index - 1], "After that", "next")}
      </nav>
    </main>
    ${footer}`,
  });
}

function profileName(link: string): string {
  const host = new URL(link).hostname.replace("www.", "");
  return profileNames[host] ?? host;
}

const firstParagraph = /^\s*<p[^>]*>([\s\S]*?)<\/p>/;

const actions: Readonly<Record<string, Markup>> = {
  "/work-with-me": html`<a class="key dark" href="https://cal.com/pulkitxm" target="_blank" rel="noopener">Book a call</a><a class="key" href="mailto:me@pulkit.page">Email me</a>`,
  "/resume": html`<a class="key dark" href="${resume.file}" download>Download the PDF</a><a class="key" href="/exp">Experience</a>`,
};

const pictures: Readonly<Record<string, { image: string; small: string }>> = {
  "/work-with-me": {
    image: "/assets/builds/claude-directory.webp",
    small: "/assets/covers/claude-directory.webp",
  },
  "/designs": {
    image: "/assets/content/designs/v4.webp",
    small: smallPhoto("/assets/content/designs/v4.webp"),
  },
};

function withSmallPictures(body: string): string {
  return body
    .replace(/(src="\/assets\/content\/designs\/[^>]*) loading="lazy"/, "$1")
    .replace(
      /src="(\/assets\/content\/designs\/[^"]+)"/g,
      (source, path: string) =>
        `${source} srcset="${smallPhoto(path)} 840w, ${path} 1440w" sizes="(width <= 800px) 92vw, 760px"`,
    );
}

export function documentPage(entry: Entry): string {
  const first = firstParagraph.exec(entry.body)?.[1];
  const sheet = entry.path === "/resume";
  const cover = pictures[entry.path];
  return shell({
    path: entry.path,
    title: `${entry.title.replace(/\.$/, "")}, Pulkit`,
    description: entry.description,
    ...(cover && { script: "build" }),
    current: "about",
    markdown: true,
    head: headOf(entry),
    body: html`<main id="main" class="build-page">
      ${opening({
        path: entry.path,
        title: entry.title,
        line: first && !sheet ? raw(first) : entry.description,
        ...(cover && sizedPicture(cover, 840, entry.title)),
        keys: actions[entry.path],
      })}
      ${
        sheet
          ? html`<a class="sheet enter" href="${resume.file}" aria-label="Open the résumé as a PDF"><img src="${resume.picture}" srcset="${resume.small} 700w, ${resume.medium} 1000w, ${resume.picture} ${resume.width}w" sizes="(width <= 1000px) 92vw, 900px" width="${resume.width}" height="${resume.height}" alt="The résumé, one page" fetchpriority="high" /></a>`
          : article(
              {
                ...entry,
                body: withSmallPictures(entry.body.replace(firstParagraph, "")),
              },
              `enter ${entry.path.slice(1)}`,
            )
      }
      ${pageSteps(entry.path)}
    </main>
    ${footer}`,
  });
}
