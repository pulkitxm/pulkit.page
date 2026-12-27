import { hush, say } from "./lib/notch.ts";
import { still } from "./lib/surface.ts";

const root = document.documentElement;
const builds = [...document.querySelectorAll<HTMLElement>("[data-build]")];
const mostNamed = 70;
let latest: ViewTransition | undefined;

function nameVisible(named: boolean): void {
  let count = 0;
  for (const [index, build] of builds.entries()) {
    const box = build.getBoundingClientRect();
    const visible = named && box.width > 0 && box.bottom > 0 && box.top < innerHeight;
    count += Number(visible);
    build.style.viewTransitionName = visible && count <= mostNamed ? `build-${index}` : "";
  }
}

function rearrange(change: () => void, morph: boolean): void {
  if (!document.startViewTransition || still) {
    change();
    return;
  }
  nameVisible(morph);
  root.dataset.change = "shelf";
  const transition = document.startViewTransition(() => {
    change();
    nameVisible(morph);
  });
  latest = transition;
  transition.ready.catch(() => undefined);
  transition.finished.finally(() => {
    if (latest === transition) {
      nameVisible(false);
      delete root.dataset.change;
    }
  });
}

function startShelf(form: HTMLFormElement, grid: HTMLElement): void {
  const status = document.querySelector("[data-status]");
  const nothing = document.querySelector<HTMLElement>(".nothing");
  const query = form.elements.namedItem("q") as HTMLInputElement;
  const kinds = form.elements.namedItem("kind") as RadioNodeList;
  const view = form.elements.namedItem("view") as RadioNodeList;

  const apply = () => {
    const terms = query.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const build of builds) {
      const words = build.dataset.words ?? "";
      const visible =
        (kinds.value === "all" || build.dataset.kind === kinds.value) &&
        terms.every((term) => words.includes(term));
      build.hidden = !visible;
      shown += Number(visible);
    }
    nothing?.toggleAttribute("hidden", shown > 0);
    status?.replaceChildren(`${shown} ${shown === 1 ? "project" : "projects"}`);
    grid.classList.toggle("wall", view.value === "wall");
    hush();
  };
  const change = () => {
    apply();
    const start = (grid.parentElement?.getBoundingClientRect().top ?? 0) + scrollY;
    const bar = form.getBoundingClientRect().height + Number.parseFloat(getComputedStyle(form).top);
    if (scrollY > start - bar) {
      scrollTo({ top: start - bar, behavior: "instant" });
    }
  };
  const save = () => {
    const search = new URLSearchParams();
    for (const [key, value, usual] of [
      ["kind", kinds.value, "all"],
      ["q", query.value, ""],
      ["view", view.value, "cards"],
    ] as const) {
      if (value !== usual) {
        search.set(key, value);
      }
    }
    history.replaceState(history.state, "", search.size > 0 ? `?${search}` : location.pathname);
  };
  const restore = () => {
    const asked = new URLSearchParams(location.search);
    query.value = asked.get("q") ?? "";
    view.value = asked.get("view") === "wall" ? "wall" : "cards";
    kinds.value = asked.get("kind") ?? "all";
    if (!kinds.value) {
      kinds.value = "all";
    }
  };

  restore();
  apply();
  form.addEventListener("input", (event) => {
    save();
    rearrange(change, (event.target as HTMLInputElement).name !== "view");
  });
  form.addEventListener("submit", (event) => event.preventDefault());
  addEventListener("pageshow", () => {
    restore();
    apply();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !(event.target as Element).closest("input, dialog")) {
      event.preventDefault();
      query.focus();
    }
  });
  grid.addEventListener("pointermove", (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("[data-build] > a");
    if (link && event.pointerType === "mouse" && grid.classList.contains("wall")) {
      const read = (part: string) => link.querySelector(part)?.textContent ?? "";
      say(read("strong"), read(".tagline"), getComputedStyle(link).getPropertyValue("--color"));
    }
  });
  grid.addEventListener("pointerleave", hush);
}

const filters = document.querySelector<HTMLFormElement>("[data-shelf]");
const shelf = document.querySelector<HTMLElement>(".grid");
if (filters && shelf) {
  startShelf(filters, shelf);
}
