import { startCards } from "./lib/cards.ts";
import { hush } from "./lib/notch.ts";
import { still } from "./lib/surface.ts";

const sizes = ["tiny", "small", "medium", "large"];
const builds = [...document.querySelectorAll<HTMLElement>("[data-build]")];
const byHue = [...builds].sort(
  (left, right) => Number(left.dataset.hue) - Number(right.dataset.hue),
);

function rearrange(change: () => void): void {
  if (document.startViewTransition && !still) {
    document.startViewTransition(change).ready.catch(() => undefined);
  } else {
    change();
  }
}

function startShelf(form: HTMLFormElement, grid: HTMLElement): void {
  const status = document.querySelector("[data-status]");
  const nothing = document.querySelector<HTMLElement>(".nothing");
  const query = form.elements.namedItem("q") as HTMLInputElement;
  const shelf = form.elements.namedItem("shelf") as HTMLSelectElement;
  const order = form.elements.namedItem("order") as HTMLSelectElement;
  const size = form.elements.namedItem("size") as HTMLInputElement;

  const filter = () => {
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
  const resize = () => {
    const chosen = sizes[Number(size.value)] ?? "medium";
    grid.className = `grid ${chosen}`;
    size.setAttribute("aria-valuetext", chosen);
    hush();
  };
  const sort = () => grid.append(...(order.value === "color" ? byHue : builds));

  const asked = new URLSearchParams(location.search);
  query.value = asked.get("q") ?? "";
  const wanted = asked.get("shelf");
  if ([...shelf.options].some((option) => option.value === wanted)) {
    shelf.value = wanted ?? "all";
  }
  filter();
  resize();
  sort();
  query.addEventListener("input", filter);
  shelf.addEventListener("change", () => rearrange(filter));
  order.addEventListener("change", () => rearrange(sort));
  size.addEventListener("input", () => rearrange(resize));
  form.addEventListener("submit", (event) => event.preventDefault());
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !(event.target as Element).closest("input, dialog")) {
      event.preventDefault();
      query.focus();
    }
  });
}

startCards();
const filters = document.querySelector<HTMLFormElement>(".filters");
const shelfGrid = document.querySelector<HTMLElement>(".grid");
if (filters && shelfGrid) {
  startShelf(filters, shelfGrid);
}
