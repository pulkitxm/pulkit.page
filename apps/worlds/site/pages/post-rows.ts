import { html, type Markup } from "../html.ts";
import type { Post } from "../posts.ts";

const day = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", timeZone: "UTC" });

function shortDay(date: string): string {
  return day.format(new Date(date));
}

export function postRows(posts: readonly Post[]): Markup {
  return html`<ul class="rows">
          ${posts.map(
            (post) => html`<li>
            <a href="${post.path}" data-pattern="${post.path}">
              <strong>${post.title}</strong>
              <span>${post.series?.title ?? post.tags[0] ?? "Note"}</span>
              <time datetime="${post.date}">${shortDay(post.date)}</time>
            </a>
          </li>`,
          )}
        </ul>`;
}
