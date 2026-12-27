import { heat } from "../../scripts/lib/heat.ts";
import type { Build } from "../builds.ts";
import { html, type Markup, raw } from "../html.ts";
import { rounded } from "../lib/round.ts";

export interface Shown extends Build {
  heat: number;
}

export function picture(build: Build, sizes: string, eager: boolean, alt = ""): Markup {
  return html`<img src="${build.image}" srcset="${build.small} 840w, ${build.image} 1280w" sizes="${sizes}" width="1280" height="800" alt="${alt}" ${raw(eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"')} />`;
}

export function starred(stars: number): string {
  return `${rounded(stars)} stars`;
}

export function buildCard(build: Shown, eager = false, links = false): Markup {
  const color = `--color: light-dark(${heat(build.heat, false)}, ${heat(build.heat, true)})`;
  const words = [build.title, build.tagline, build.type, ...build.stack].join(" ").toLowerCase();
  return html`<article class="build" data-build data-kind="${links ? build.group : build.shelf}" data-words="${words}">
            <a href="${build.path}" style="${raw(color)}"${build.video && html` data-video="${build.video}"`}>
              <span class="cover" data-picture="${build.path}">${picture(build, "(width <= 700px) 92vw, 340px", eager)}</span>
              ${build.stars && html`<small class="stars">${starred(build.stars)}</small>`}
              <strong>${build.title}</strong>
              <span class="tagline">${links ? build.type : build.tagline}</span>
            </a>
            ${
              links &&
              html`<p class="card-links"><a href="${build.live}" target="_blank" rel="noopener" aria-label="Preview ${build.title}">Preview</a> <a href="${build.source}" target="_blank" rel="noopener" aria-label="Source of ${build.title}">Source</a></p>`
            }
          </article>`;
}
