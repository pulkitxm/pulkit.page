import { html, raw } from "../html.ts";
import { rounded } from "../lib/round.ts";
import type { Post, Series } from "../posts.ts";
import { minuteTiles, postRows } from "./post-rows.ts";
import { readingRail } from "./rail.ts";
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
        "What I learned while building things, from system design to the way a button should move.",
      content: html`<nav class="chips" aria-label="Series">
          <a href="/writing/"${!current && raw(' aria-current="page"')}><span>All</span><small>${rounded(posts.length)}</small></a>
          ${series.map((entry) => html`<a href="${entry.path}"${entry === current && raw(' aria-current="page"')}><span>${entry.title}</span><small>${rounded(inSeries(entry).length)}</small></a>`)}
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
    canonical: post.original,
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
      url: post.original,
      author: person,
    },
    layout: "post",
    head: `<link rel="stylesheet" href="/writing.css" />${post.head}`,
    body: frame({
      title: post.title,
      intro: html`<a href="${post.series?.path ?? "/writing/"}">${post.series?.title ?? "Writing"}</a>
          <time datetime="${post.date}">${longDay.format(new Date(post.date))}</time>
          <span>${post.minutes} min read</span>`,
      rail: readingRail({
        title: post.title,
        address,
        minutes: post.minutes,
        headings: post.headings,
      }),
      content: html`<article class="article">${raw(post.body)}</article>
        <nav class="steps" aria-label="More posts">
          ${older && html`<a class="previous" href="${older.path}" rel="prev"><span>Older</span><strong>${older.title}</strong></a>`}
          ${newer && html`<a class="next" href="${newer.path}" rel="next"><span>Newer</span><strong>${newer.title}</strong></a>`}
          ${!(older || newer) && html`<a class="next" href="/writing/"><span>Back to</span><strong>All posts</strong></a>`}
        </nav>`,
    }),
  });
}
