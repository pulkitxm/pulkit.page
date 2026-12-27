import { analyticsScript } from "@pulkit/engine/src/render/layouts.ts";
import { cardOf, categories } from "../cards.ts";
import { markdownOf } from "../crawl.ts";
import { html, type Markup, raw } from "../html.ts";
import { headScript } from "../lib/head-script.ts";
import { origin } from "../lib/origin.ts";

type Section = "builds" | "writing" | "tools" | "about";

interface Shell {
  path: string;
  canonical?: string;
  title: string;
  description: string;
  body: Markup;
  script?: string;
  head?: string;
  data?: object;
  markdown?: boolean;
  current?: Section;
  layout?: string;
  type?: "article" | "website";
  preload?: readonly string[];
}

interface Frame {
  title: string;
  intro: Markup | string;
  actions?: Markup | false;
  rail?: Markup;
  content: Markup;
}

const sections = [
  { id: "builds", href: "/projects/", label: "Projects" },
  { id: "writing", href: "/writing/", label: "Writing" },
  { id: "tools", href: "/tools/", label: "Tools" },
  { id: "about", href: "/about/", label: "About" },
] as const;

const profiles = [
  { href: "https://x.com/puulkit", label: "X" },
  { href: "https://github.com/pulkitxm", label: "GitHub" },
  { href: "https://www.linkedin.com/in/pulkitxm", label: "LinkedIn" },
] as const;

function header(current: Shell["current"]): Markup {
  return html`<header class="notch">
      <div class="notch-bar">
        <a class="home-link" href="/" aria-label="Pulkit, home">p<span>ulkit</span></a>
        <nav aria-label="Main">
          ${sections.map(
            ({ id, href, label }) =>
              html`<a href="${href}"${id === current && raw(' aria-current="page"')}>${label}</a>`,
          )}
        </nav>
        <button type="button" data-theme-toggle aria-label="Switch between light and dark">
          <svg class="sun" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 4h4v4H4zM5 0h2v2H5zM5 10h2v2H5zM0 5h2v2H0zM10 5h2v2h-2zM1 1h2v2H1zM9 1h2v2H9zM1 9h2v2H1zM9 9h2v2H9z" /></svg>
          <svg class="moon" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 1h3v1H6v1H5v3h1v1h1v1h3V7h1v2h-1v1H9v1H4v-1H3V9H2V8H1V4h1V3h1V2h1z" /></svg>
        </button>
        <button type="button" data-find aria-label="Search" aria-keyshortcuts="Meta+K Control+K">
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1h4v1H3zM2 2h1v1H2zM7 2h1v1H7zM1 3h1v4H1zM8 3h1v4H8zM2 7h1v1H2zM7 7h1v1H7zM3 8h4v1H3zM8 8h1v1H8zM9 9h1v1H9zM10 10h1v1h-1z" /></svg>
        </button>
      </div>
      <div class="notch-live" aria-hidden="true"><p><i></i><strong></strong><span></span></p></div>
    </header>`;
}

const columns = [
  {
    label: "Work",
    links: [
      { href: "/projects/", label: "Projects" },
      { href: "/claude-directory/", label: "Claude directory" },
      { href: "/tools/", label: "Tools" },
      { href: "/designs/", label: "Old versions" },
    ],
  },
  {
    label: "Me",
    links: [
      { href: "/about/", label: "About" },
      { href: "/exp/", label: "Experience" },
      { href: "/ai/", label: "How I use AI" },
      { href: "/events/", label: "Events" },
      { href: "/gears/", label: "Tools I use" },
    ],
  },
  {
    label: "Say hello",
    links: [
      { href: "/work-with-me/", label: "Work with me" },
      { href: "/contact/", label: "Contact" },
      { href: "/guestbook/", label: "Guestbook" },
      { href: "/resume/", label: "Résumé" },
    ],
  },
  { label: "Elsewhere", links: profiles },
] as const;

export const footer = html`<footer class="foot" id="end">
      ${columns.map(
        ({ label, links }) => html`<nav aria-label="${label}">
        <p>${label}</p>
        ${links.map(({ href, label: name }) => html`<a href="${href}"${href.startsWith("http") && raw(' target="_blank" rel="noopener"')}>${name}</a>`)}
      </nav>`,
      )}
    </footer>`;

export const person = {
  "@type": "Person",
  name: "Pulkit",
  url: `${origin}/`,
  jobTitle: "Software Engineer",
  sameAs: profiles.map(({ href }) => href),
};

export function frame({ title, intro, actions, rail, content }: Frame): Markup {
  return html`<main id="main" class="page${rail && " railed"}">
      <header class="page-top enter">
        <div>
          <h1>${title}</h1>
          <div class="intro-line">${intro}</div>
        </div>
        ${actions && html`<div class="keys">${actions}</div>`}
      </header>
      ${rail && html`<aside class="rail enter">${rail}</aside>`}
      <div class="content enter">${content}</div>
    </main>
    ${footer}`;
}

function structured(data: object): Markup {
  const text = JSON.stringify({ "@context": "https://schema.org", ...data });
  return html`<script type="application/ld+json">${raw(text.replaceAll("<", "\\u003c"))}</script>`;
}

function trail({ path, title }: Shell): object {
  const section = Object.entries(categories).find(
    ([start]) => path !== start && path.startsWith(start),
  );
  const steps = [
    { name: "Pulkit", item: `${origin}/` },
    ...(section ? [{ name: section[1], item: origin + section[0] }] : []),
    { name: title.replace(/,? (?:by )?Pulkit$/, ""), item: origin + path },
  ];
  return {
    "@type": "BreadcrumbList",
    itemListElement: steps.map((step, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...step,
    })),
  };
}

export function shell(page: Shell): string {
  const address = page.canonical ?? `${origin}${page.path}`;
  return html`<!doctype html>
<html lang="en" data-theme="light"${page.script && html` data-script="/scripts/${page.script}.js"`}${page.layout && raw(` class="${page.layout}"`)}>
  <head>
    <meta charset="utf-8" />
    <title>${page.title}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="description" content="${page.description}" />
    <meta name="robots" content="${page.path === "/404.html" ? "noindex, follow" : "index, follow, max-image-preview:large"}" />
    <meta name="theme-color" content="#e9e9e7" />
    <link rel="canonical" href="${address}" />
    <meta property="og:type" content="${page.type ?? "website"}" />
    <meta property="og:title" content="${page.title}" />
    <meta property="og:description" content="${page.description}" />
    <meta property="og:url" content="${address}" />
    <meta property="og:image" content="${origin}${cardOf(page.path)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${page.title}" />
    <meta property="og:site_name" content="Pulkit" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@puulkit" />
    <link rel="alternate" type="application/atom+xml" title="Pulkit" href="/feed.xml" />
    ${page.markdown && html`<link rel="alternate" type="text/markdown" href="${markdownOf(page.path)}" />`}
    ${page.data && structured(page.data)}
    ${!page.canonical && page.path.length > 1 && page.path !== "/404.html" && structured(trail(page))}
    <link rel="icon" href="/favicon.ico" sizes="32x32" />
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/assets/covers/touch-icon.png" />
    <link rel="preload" href="/assets/fonts/geist.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/assets/fonts/geist-pixel.woff2" as="font" type="font/woff2" crossorigin />
    ${page.preload?.map((path) => html`<link rel="preload" href="${path}" as="fetch" crossorigin />`)}
    <style>@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }</style>
    <script>${raw(headScript)}</script>
    <link rel="stylesheet" href="/styles.css" />
    ${raw(page.head ?? "")}
    <script type="module" src="/scripts/site.js"></script>
    ${page.script && html`<script type="module" src="/scripts/${page.script}.js"></script>`}
    ${raw(analyticsScript())}
  </head>
  <body>
    <a class="skip" href="#main">Skip to content</a>
    ${header(page.current)}
    ${page.body}
  </body>
</html>
`.text;
}
