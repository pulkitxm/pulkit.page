import { html, type Markup } from "../html.ts";
import { buildCard, picture, type Shown } from "./card.ts";
import { frame, shell } from "./shell.ts";

function installRow(build: Shown): Markup {
  return html`<li>
              <a href="${build.path}"><span class="cover" data-picture="${build.path}">${picture(build, "(width <= 700px) 92vw, 440px", true)}</span><strong>${build.title}</strong><span class="tagline">${build.tagline}</span></a>
              <div class="install"><code>${build.install}</code><button type="button" data-copy="${build.install}">Copy</button></div>
            </li>`;
}

function part(title: string, note: string, content: Markup): Markup {
  return html`<section class="shelf-part">
          <div class="shelf-words"><h2>${title}</h2><p>${note}</p></div>
          ${content}
        </section>`;
}

export function toolsPage(builds: readonly Shown[]): string {
  const usable = builds.filter(
    ({ repo, shelf }) => repo && ["tools", "games", "extensions"].includes(shelf),
  );
  const installed = usable.filter(({ install }) => install);
  const online = usable.filter(({ install, live }) => !install && live);
  const code = usable.filter(({ install, live, shelf }) => !(install || live) && shelf !== "games");
  const grid = (entries: readonly Shown[]) =>
    html`<div class="grid">${entries.map((build) => buildCard(build))}</div>`;
  return shell({
    path: "/tools/",
    title: "Tools by Pulkit",
    description:
      "Terminal tools, Mac apps, browsers and extensions that Pulkit built and gives away. Install one with a single command.",
    script: "builds",
    current: "tools",
    body: frame({
      title: "Tools",
      intro: "I built these because I needed them. Take any of them and use it.",
      content: html`${part("Install with one line", "Copy the command, paste it in your terminal.", html`<ul class="installs">${installed.map(installRow)}</ul>`)}
        ${part("Open the site", "Play it, try it or download it there.", grid(online))}
        ${part("Get it from GitHub", "Each page says what it does and links to the code.", grid(code))}`,
    }),
  });
}
