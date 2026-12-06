import { initPreviews } from "./demos/previews.ts";
import { fuzzyIncludes } from "./lib/fuzzy.ts";

type SortBy = "title" | "lastUpdated";
type Order = "asc" | "desc";

const grid = document.querySelector<HTMLElement>("[data-comp-grid]");
const empty = document.querySelector<HTMLElement>("[data-comp-empty]");
const input = document.querySelector<HTMLInputElement>("[data-comp-search]");
const clear = document.querySelector<HTMLElement>("[data-comp-clear]");
const toggle = document.querySelector<HTMLElement>("[data-sort-toggle]");
const menu = document.querySelector<HTMLElement>("[data-sort-menu]");
const label = document.querySelector<HTMLElement>("[data-sort-label]");
const items = [...(grid?.querySelectorAll<HTMLElement>(":scope > li[data-slug]") ?? [])];
const arrowUp = "m5 12 7-7 7 7";
const arrowDown = "m19 12-7 7-7-7";

const state = { order: "desc" as Order, query: "", sort: "lastUpdated" as SortBy };

function matches(item: HTMLElement, query: string): boolean {
  const title = (item.dataset.title ?? "").toLowerCase();
  const slug = item.dataset.slug ?? "";
  const description = item.querySelector("p")?.textContent?.toLowerCase() ?? "";
  if (title.includes(query) || slug.includes(query)) {
    return true;
  }
  return (
    fuzzyIncludes(title, query, 0.3, 100) ||
    fuzzyIncludes(slug, query, 0.3, 100) ||
    description.includes(query)
  );
}

function sorted(): HTMLElement[] {
  const list = [...items];
  if (state.sort === "title") {
    list.sort((a, b) => (a.dataset.title ?? "").localeCompare(b.dataset.title ?? ""));
    if (state.order === "desc") {
      list.reverse();
    }
  }
  return list;
}

function orderFor(field: SortBy): Order {
  if (state.sort === field) {
    return state.order;
  }
  return field === "title" ? "asc" : "desc";
}

function render(): void {
  if (!grid) {
    return;
  }
  const query = state.query.toLowerCase().trim();
  const visible = sorted().filter((item) => !query || matches(item, query));
  for (const item of items) {
    item.classList.toggle("hidden", !visible.includes(item));
  }
  grid.replaceChildren(...visible, ...items.filter((item) => !visible.includes(item)));
  for (const [index, item] of visible.entries()) {
    item.querySelector("[data-position]")?.setAttribute("content", String(index + 1));
  }
  grid.parentElement?.classList.toggle("hidden", visible.length === 0);
  empty?.classList.toggle("hidden", visible.length > 0);
  clear?.classList.toggle("hidden", !state.query);
  const text = `${state.sort === "title" ? "Title" : "Last updated"} ${state.order === "asc" ? "↑" : "↓"}`;
  if (label) {
    label.textContent = text;
  }
  toggle?.setAttribute("aria-label", `Sort by ${text}`);
  for (const option of menu?.querySelectorAll<HTMLElement>("[data-sort]") ?? []) {
    const field = option.dataset.sort === "title" ? "title" : "lastUpdated";
    const path = option.querySelector("path");
    path?.setAttribute("d", orderFor(field) === "asc" ? arrowUp : arrowDown);
    path?.nextElementSibling?.setAttribute(
      "d",
      orderFor(field) === "asc" ? "M12 19V5" : "M12 5v14",
    );
  }
}

function syncUrl(): void {
  const params = new URLSearchParams(globalThis.location.search);
  for (const [key, value, fallback] of [
    ["search", state.query, ""],
    ["sort", state.sort, "lastUpdated"],
    ["order", state.order, "desc"],
  ] as const) {
    if (value && value !== fallback) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
  }
  const query = params.toString();
  const path = globalThis.location.pathname;
  globalThis.history.replaceState(null, "", query ? `${path}?${query}` : path);
}

function readUrl(): void {
  const params = new URLSearchParams(globalThis.location.search);
  state.query = params.get("search") ?? "";
  state.sort = params.get("sort") === "title" ? "title" : "lastUpdated";
  state.order = params.get("order") === "asc" ? "asc" : "desc";
  if (input) {
    input.value = state.query;
  }
  render();
}

function setMenu(open: boolean): void {
  menu?.classList.toggle("hidden", !open);
  toggle?.setAttribute("aria-expanded", String(open));
  if (toggle) {
    toggle.dataset.state = open ? "open" : "closed";
  }
}

input?.addEventListener("input", () => {
  state.query = input.value;
  render();
  syncUrl();
});
clear?.addEventListener("click", () => {
  state.query = "";
  if (input) {
    input.value = "";
  }
  render();
  syncUrl();
});
toggle?.addEventListener("click", (event) => {
  event.stopPropagation();
  setMenu(menu?.classList.contains("hidden") ?? false);
});
for (const option of menu?.querySelectorAll<HTMLElement>("[data-sort]") ?? []) {
  option.addEventListener("click", () => {
    const field: SortBy = option.dataset.sort === "title" ? "title" : "lastUpdated";
    if (state.sort === field) {
      state.order = state.order === "asc" ? "desc" : "asc";
    } else {
      state.sort = field;
      state.order = field === "title" ? "asc" : "desc";
    }
    setMenu(false);
    render();
    syncUrl();
  });
}
document.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenu(false);
  }
});
const previewObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const host = entry.target;
      const template = host.querySelector<HTMLTemplateElement>(":scope > template[data-preview]");
      if (!template) {
        continue;
      }
      for (const child of [...host.children]) {
        if (child !== template) {
          child.remove();
        }
      }
      if (entry.isIntersecting) {
        host.append(document.importNode(template.content, true));
      }
    }
  },
  { rootMargin: "100px", threshold: 0 },
);
for (const host of document.querySelectorAll("[data-preview-host]")) {
  previewObserver.observe(host);
}
globalThis.addEventListener("popstate", readUrl);
readUrl();
initPreviews();
