import { html, type Markup, raw } from "../html.ts";
import type { Post } from "../posts.ts";

const day = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", timeZone: "UTC" });

export function minuteTiles(minutes: number): Markup {
  return html`<span class="minutes" data-minutes aria-hidden="true">${raw("<i></i>".repeat(minutes))}</span>`;
}

export function postRows(posts: readonly Post[], slots = false): Markup {
  return html`<ul class="rows">
          ${posts.map(
            (post) => html`<li>
            <a href="${post.path}">
              ${slots && html`<i data-tile="${post.path}"></i>`}
              <time datetime="${post.date}">${day.format(new Date(post.date))}</time>
              <strong>${post.title}</strong>
              <span class="length">${minuteTiles(post.minutes)}<small>${post.minutes} min</small></span>
            </a>
          </li>`,
          )}
        </ul>`;
}
