import { html, type Markup, raw } from "../html.ts";

const origin = "https://pulkit.page";

interface Shell {
  path: string;
  title: string;
  description: string;
  body: Markup;
  script?: string;
  head?: string;
  image?: string;
  current?: "builds" | "writing" | "about";
  layout?: string;
  type?: "article" | "website";
}

const sections = [
  { id: "builds", href: "/builds/", label: "Builds" },
  { id: "writing", href: "/writing/", label: "Writing" },
  { id: "about", href: "/about/", label: "About" },
] as const;

function header(current: Shell["current"]): Markup {
  return html`<header class="notch">
      <div class="notch-bar">
        <a class="home-link" href="/">pulkit</a>
        <nav aria-label="Main">
          ${sections.map(
            ({ id, href, label }) =>
              html`<a href="${href}"${id === current && raw(' aria-current="page"')}>${label}</a>`,
          )}
        </nav>
        <button type="button" data-find aria-label="Search" aria-keyshortcuts="Meta+K Control+K">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
        </button>
      </div>
      <div class="notch-live" aria-hidden="true"><p><i></i><strong></strong><span></span></p></div>
    </header>`;
}

export const footer = html`<footer class="foot">
      <p>© 2026 Pulkit</p>
      <nav aria-label="Elsewhere">
        <a href="https://x.com/puulkit" target="_blank" rel="noopener">X</a>
        <a href="https://github.com/pulkitxm" target="_blank" rel="noopener">GitHub</a>
        <a href="https://www.linkedin.com/in/pulkitxm" target="_blank" rel="noopener">LinkedIn</a>
        <a href="mailto:me@pulkit.page">Email</a>
      </nav>
    </footer>`;

export function shell(page: Shell): string {
  const address = `${origin}${page.path}`;
  return html`<!doctype html>
<html lang="en" data-theme="light"${page.layout && raw(` class="${page.layout}"`)}>
  <head>
    <meta charset="utf-8" />
    <title>${page.title}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="description" content="${page.description}" />
    <meta name="theme-color" content="#dfe2e6" />
    <link rel="canonical" href="${address}" />
    <meta property="og:type" content="${page.type ?? "website"}" />
    <meta property="og:title" content="${page.title}" />
    <meta property="og:description" content="${page.description}" />
    <meta property="og:url" content="${address}" />
    ${
      page.image &&
      html`<meta property="og:image" content="${origin}${page.image}" />
    <meta name="twitter:card" content="summary_large_image" />`
    }
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
    <link rel="preload" href="/assets/fonts/geist-pixel.woff2" as="font" type="font/woff2" crossorigin />
    <style>@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }</style>
    <link rel="stylesheet" href="/styles.css" />
    ${raw(page.head ?? "")}
    <script type="module" src="/scripts/site.js"></script>
    ${page.script && html`<script type="module" src="/scripts/${page.script}.js"></script>`}
  </head>
  <body>
    <a class="skip" href="#main">Skip to content</a>
    ${header(page.current)}
    ${page.body}
  </body>
</html>
`.text;
}
