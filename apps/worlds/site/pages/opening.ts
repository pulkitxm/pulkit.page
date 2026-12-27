import { html, type Markup, raw } from "../html.ts";
import { bannerOf } from "../photos.ts";

const longTitle = 34;

interface Opening {
  path: string;
  title: string;
  line?: Markup | string;
  image?: string;
  picture?: Markup;
  keys?: Markup | "" | false;
}

export function bannerPicture(source: string | undefined, title: string) {
  if (!source) {
    return {};
  }
  return sizedPicture(bannerOf(source), 840, title);
}

export function sizedPicture(
  { image, small }: { image: string; small: string },
  width: number,
  title: string,
) {
  return {
    image,
    picture: html`<img src="${image}" srcset="${small} ${width}w, ${image} 1280w" sizes="(width <= 1000px) 116vw, 1280px" width="1280" height="800" alt="${title}" fetchpriority="high" />`,
  };
}

export function opening({ path, title, line, image, picture, keys }: Opening): Markup {
  return html`<header class="banner${!image && " plain"}">
        ${
          image &&
          html`<div class="stage" data-picture="${path}" data-source="${image}">
          ${picture ?? html`<img src="${image}" width="1280" height="800" alt="${title}" fetchpriority="high" />`}
          <canvas aria-hidden="true"></canvas>
        </div>`
        }
        <div class="banner-words">
          <div>
            <h1${title.length > longTitle && raw(' class="long"')}>${title}</h1>
            ${line && html`<p>${line}</p>`}
          </div>
          ${keys && html`<div class="keys">${keys}</div>`}
        </div>
      </header>`;
}

export function fact(name: string, value: Markup | string | undefined | false): Markup | false {
  return Boolean(value) && html`<div><dt>${name}</dt><dd>${value || ""}</dd></div>`;
}

export function step(
  target: { path: string; title: string } | undefined,
  label: string,
  direction: "previous" | "next",
): Markup | undefined {
  return (
    target &&
    html`<a class="${direction}" href="${target.path}" rel="${raw(direction === "next" ? "next" : "prev")}">
          <span>${label}</span>
          <strong>${target.title}</strong>
        </a>`
  );
}

const story = [
  { path: "/about/", title: "About" },
  { path: "/exp/", title: "Experience" },
  { path: "/resume/", title: "Résumé" },
  { path: "/events/", title: "Events" },
  { path: "/designs/", title: "Old versions" },
  { path: "/gears/", title: "Tools I use" },
  { path: "/guestbook/", title: "Guestbook" },
  { path: "/work-with-me/", title: "Work with me" },
  { path: "/contact/", title: "Contact" },
];

export function pageSteps(path: string): Markup {
  const index = story.findIndex((page) => page.path === path);
  return html`<nav class="steps" aria-label="More pages">
        ${step(story.at(index - 1), "Previous", "previous")}
        ${step(story[(index + 1) % story.length], "Next", "next")}
      </nav>`;
}
