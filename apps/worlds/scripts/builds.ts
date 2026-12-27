import { startCards } from "./lib/cards.ts";
import { createHalftone } from "./lib/gl/halftone.ts";
import { createStage, still } from "./lib/stage.ts";

const featured = [
  "edith",
  "slow-voyage",
  "sidi-bou-said-3d-walk",
  "surfers",
  "liquid-metal-foundry",
  "kaksha",
  "vaporwave-outrun-design-system",
];
const builds = [...document.querySelectorAll<HTMLElement>("[data-build]")];

function startMarquee(): void {
  const canvas = document.querySelector<HTMLCanvasElement>(".marquee canvas");
  const label = document.querySelector<HTMLAnchorElement>("[data-marquee]");
  if (!(canvas && label)) {
    return;
  }
  createStage(canvas, ({ gl }) => {
    const halftone = createHalftone(gl);
    let index = 0;
    let waited = 0;
    const show = () => {
      const href = `/builds/${featured[index]}/`;
      const build = builds.find((item) => item.querySelector("a")?.pathname === href);
      const source = build?.querySelector("img")?.getAttribute("src");
      if (source) {
        halftone.show(source, 0.2).then(() => {
          label.textContent = build?.querySelector("strong")?.textContent ?? "";
          label.href = href;
        });
      }
    };
    show();
    return (frame) => {
      waited += frame.delta;
      if (waited > 5200 && !still) {
        waited = 0;
        index = (index + 1) % featured.length;
        show();
      }
      const reach = frame.width > 560 ? 120 : 44;
      const width = Math.min(frame.width - reach * 1.6, (frame.height - reach * 1.4) * 1.6);
      const height = width / 1.6;
      const left = (frame.width - width) / 2;
      const top = (frame.height - height) / 2;
      halftone.draw({ left, top, width, height, reach }, frame, still ? 0 : 1900);
    };
  });
}

function startFilters(form: HTMLFormElement): void {
  const status = document.querySelector("[data-status]");
  const nothing = document.querySelector<HTMLElement>(".nothing");
  const groups = [...document.querySelectorAll<HTMLElement>("[data-group]")];
  const query = form.elements.namedItem("q") as HTMLInputElement;
  const shelf = form.elements.namedItem("shelf") as RadioNodeList;

  const apply = () => {
    const terms = query.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const build of builds) {
      const words = build.dataset.words ?? "";
      const visible =
        (shelf.value === "all" || build.dataset.shelf === shelf.value) &&
        terms.every((term) => words.includes(term));
      build.hidden = !visible;
      shown += Number(visible);
    }
    for (const group of groups) {
      const count = group.querySelectorAll("[data-build]:not([hidden])").length;
      group.hidden = count === 0;
      group.querySelector("h2 small")?.replaceChildren(String(count));
    }
    form.classList.toggle("narrowed", shown < builds.length);
    if (nothing) {
      nothing.hidden = shown > 0;
    }
    if (status) {
      status.textContent = `${shown} ${shown === 1 ? "build" : "builds"}`;
    }
    const search = new URLSearchParams();
    if (shelf.value !== "all") {
      search.set("shelf", shelf.value);
    }
    if (query.value) {
      search.set("q", query.value);
    }
    history.replaceState(null, "", search.size > 0 ? `?${search}` : location.pathname);
  };

  const asked = new URLSearchParams(location.search);
  query.value = asked.get("q") ?? "";
  const wanted = asked.get("shelf");
  if ([...shelf].some((input) => (input as HTMLInputElement).value === wanted)) {
    shelf.value = wanted ?? "all";
  }
  if (location.search) {
    apply();
    form.scrollIntoView();
  }
  query.addEventListener("input", apply);
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("change", (event) => {
    if ((event.target as HTMLInputElement).name !== "shelf") {
      return;
    }
    const intro = form.previousElementSibling as HTMLElement;
    const top = intro.offsetTop + intro.offsetHeight;
    if (document.startViewTransition && !still) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
    scrollTo({ top });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && document.activeElement !== query) {
      event.preventDefault();
      query.focus();
    }
  });
}

startMarquee();
startCards(builds);
const filters = document.querySelector<HTMLFormElement>(".filters");
if (filters) {
  startFilters(filters);
}
