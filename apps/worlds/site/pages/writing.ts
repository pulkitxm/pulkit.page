import { html, raw } from "../html.ts";
import { origin } from "../lib/origin.ts";
import type { Post, Series } from "../posts.ts";
import { minuteTiles, postRows } from "./post-rows.ts";
import { frame, person, shell } from "./shell.ts";

const longDay = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function byYear(posts: readonly Post[]) {
  return [...Map.groupBy(posts, (post) => post.date.slice(0, 4))].map(
    ([year, members]) => html`<section class="year">
          <h2>${year}</h2>
          ${postRows(members)}
        </section>`,
  );
}

function lead(post: Post) {
  return html`<a class="lead-post" href="${post.path}">
          <small>Newest, ${longDay.format(new Date(post.date))}</small>
          <strong>${post.title}</strong>
          <span>${post.description}</span>
          ${minuteTiles(post.minutes)}
        </a>`;
}

export function writingPage(posts: readonly Post[], series: readonly Series[], current?: Series) {
  const inSeries = (entry: Series) => posts.filter((post) => post.series?.path === entry.path);
  const shown = current ? inSeries(current) : posts;
  const [newest] = shown;
  return shell({
    path: current?.path ?? "/writing/",
    title: current ? `${current.title} by Pulkit` : "Writing by Pulkit",
    description:
      current?.description ??
      "Notes by Pulkit on building software, system design and the craft of interfaces.",
    current: "writing",
    body: frame({
      title: current?.title ?? "Writing",
      intro:
        current?.description ??
        "What I learned while building things, from system design to the way a button should move. One tile is one minute of reading.",
      content: html`<nav class="chips" aria-label="Series">
          <a href="/writing/"${!current && raw(' aria-current="page"')}><span>All</span><small>${posts.length}</small></a>
          ${series.map((entry) => html`<a href="${entry.path}"${entry === current && raw(' aria-current="page"')}><span>${entry.title}</span><small>${inSeries(entry).length}</small></a>`)}
        </nav>
        ${newest && lead(newest)}
        ${byYear(shown.slice(1))}`,
    }),
  });
}

export function postPage(post: Post, posts: readonly Post[]): string {
  const family = post.series ? posts.filter((other) => other.series === post.series) : posts;
  const index = family.indexOf(post);
  const newer = family[index - 1];
  const older = family[index + 1];
  const address = `https://pulkit.page${post.path}`;
  return shell({
    path: post.path,
    title: post.title,
    description: post.description,
    script: "writing",
    current: "writing",
    type: "article",
    markdown: true,
    data: {
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      url: `${origin}${post.path}`,
      author: person,
    },
    layout: "post",
    head: `<link rel="stylesheet" href="/writing.css" />${post.head}`,
    body: frame({
      title: post.title,
      intro: html`<a href="${post.series?.path ?? "/writing/"}">${post.series?.title ?? "Writing"}</a>
          <time datetime="${post.date}">${longDay.format(new Date(post.date))}</time>
          <span>${post.minutes} min read</span>`,
      rail: html`<p class="rail-title" aria-hidden="true"><span>${post.title}</span></p>
        ${
          post.headings.length > 1 &&
          html`<nav class="contents" aria-label="On this page">
          <ol>
            ${post.headings.map(({ id, text, group, level }) => html`<li${level === 3 && raw(' class="deep"')}><a href="#${id}" data-group="${group}">${raw(text)}</a></li>`)}
          </ol>
        </nav>`
        }
        <div class="progress">
          ${minuteTiles(post.minutes)}
          <small data-read>0% read</small>
        </div>
        <div class="share">
          <a href="https://x.com/intent/post?url=${encodeURIComponent(address)}&amp;text=${encodeURIComponent(post.title)}" target="_blank" rel="noopener">Share on X</a>
          <button type="button" data-copy="${address}">Copy link</button>
        </div>`,
      content: html`<article class="article">${raw(post.body)}</article>
        <nav class="steps" aria-label="More posts">
          ${older && html`<a class="previous" href="${older.path}" rel="prev"><span>Older</span><strong>${older.title}</strong></a>`}
          ${newer && html`<a class="next" href="${newer.path}" rel="next"><span>Newer</span><strong>${newer.title}</strong></a>`}
          ${!(older || newer) && html`<a class="next" href="/writing/"><span>Back to</span><strong>All posts</strong></a>`}
        </nav>`,
    }),
  });
}
