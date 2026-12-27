import { html, raw } from "../html.ts";
import type { Post, Series } from "../posts.ts";
import { postRows } from "./post-rows.ts";
import { arrow, footer, shell } from "./shell.ts";

const longDay = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function byYear(posts: readonly Post[]) {
  const years = [...new Set(posts.map((post) => post.date.slice(0, 4)))];
  return years.map(
    (year) => html`<section class="year">
          <h2>${year}</h2>
          ${postRows(posts.filter((post) => post.date.startsWith(year)))}
        </section>`,
  );
}

export function writingPage(posts: readonly Post[], series: readonly Series[], current?: Series) {
  const listed = current ? posts.filter((post) => post.series?.path === current.path) : posts;
  return shell({
    path: current?.path ?? "/writing/",
    title: current ? `${current.title} by Pulkit` : "Writing by Pulkit",
    description:
      current?.description ??
      "Notes by Pulkit on building software, system design and the craft of interfaces.",
    script: "writing",
    current: "writing",
    body: html`<main id="main" class="journal">
      <section class="journal-top">
        <canvas aria-hidden="true" data-pattern="${listed[0]?.path}"></canvas>
        <h1>${current?.title ?? "Writing"}</h1>
        <p>${current?.description ?? "What I learned while building things, from system design to the way a button should move."}</p>
        <nav class="chips" aria-label="Series">
          <a href="/writing/"${!current && raw(' aria-current="page"')}>All <small>${posts.length}</small></a>
          ${series.map((entry) => html`<a href="${entry.path}"${entry === current && raw(' aria-current="page"')}>${entry.title} <small>${posts.filter((post) => post.series?.path === entry.path).length}</small></a>`)}
        </nav>
      </section>
      ${byYear(listed)}
    </main>
    ${footer}`,
  });
}

export function postPage(post: Post, posts: readonly Post[]): string {
  const family = post.series ? posts.filter((other) => other.series === post.series) : posts;
  const index = family.indexOf(post);
  const newer = family[index - 1];
  const older = family[index + 1];
  const contents = post.headings.length > 1 && post.headings;
  return shell({
    path: post.path,
    title: post.title,
    description: post.description,
    script: "writing",
    current: "writing",
    type: "article",
    head: `<link rel="stylesheet" href="/writing.css" />${post.head}`,
    body: html`<main id="main" class="reading">
      <header class="post-top">
        <canvas aria-hidden="true" data-pattern="${post.path}"></canvas>
        <p>
          <a href="${post.series?.path ?? "/writing/"}">${post.series?.title ?? "Writing"}</a>
          <time datetime="${post.date}">${longDay.format(new Date(post.date))}</time>
          <span>${post.minutes} min read</span>
        </p>
        <h1>${post.title}</h1>
      </header>
      ${
        contents &&
        html`<nav class="contents" aria-label="On this page">
        <ol>
          ${contents.map(({ id, text }) => html`<li><a href="#${id}">${raw(text)}</a></li>`)}
        </ol>
      </nav>`
      }
      <article class="article">${raw(post.body)}</article>
      <nav class="steps" aria-label="More posts">
        ${older && html`<a class="previous" href="${older.path}" rel="prev"><span>Older</span><strong>${older.title}</strong></a>`}
        ${newer && html`<a class="next" href="${newer.path}" rel="next"><span>Newer</span><strong>${newer.title}</strong></a>`}
        ${!(older || newer) && html`<a class="next" href="/writing/"><span>Back to</span><strong>All posts ${arrow}</strong></a>`}
      </nav>
    </main>
    ${footer}`,
  });
}
