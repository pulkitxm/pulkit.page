import data from "./data/claude-directory.json" with { type: "json" };
import { fuzzyIncludes } from "./lib/fuzzy.ts";

interface Item {
  b: string | null;
  c: string | null;
  n: string;
  p: string | null;
  r: boolean;
  v: boolean;
}

interface Category {
  label: string;
  value: string;
}

interface State {
  query: string;
  category: string;
  provider: string;
  premium: boolean;
  preview: boolean;
  visible: number;
}

const items: Item[] = data.items;
const categories: Category[] = data.categories;
const repo = "https://github.com/pulkitxm/claude-directory";
const initialCount = 12;
const loadStep = 12;
const templatesCategory = "templates";
const activeFilter = ["border-foreground", "bg-foreground", "text-background"];
const idleFilter = [
  "border-border",
  "bg-transparent",
  "text-muted-foreground",
  "hover:text-foreground",
  "lg:hover:bg-muted",
];
const previewOn = ["border-foreground/20", "bg-foreground", "text-background"];
const previewOff = [
  "border-input",
  "bg-transparent",
  "text-muted-foreground",
  "hover:text-foreground",
];

const state: State = {
  category: "",
  premium: false,
  preview: false,
  provider: "",
  query: "",
  visible: initialCount,
};

function titleOf(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function humanize(value: string): string {
  const spaced = value.replace(/[-_]+/g, " ").trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function categoryLabel(value: string): string {
  return categories.find((entry) => entry.value === value)?.label ?? humanize(value);
}

function repoPath(item: Item): string {
  let dir = item.n;
  if (item.p) {
    dir = `templates/premium/${item.p}/${item.n}`;
  } else if (item.c) {
    dir = `${item.c}/${item.n}`;
  }
  return dir.split("/").map(encodeURIComponent).join("/");
}

function matches(item: Item, query: string): boolean {
  const name = item.n.toLowerCase();
  const title = titleOf(item.n).toLowerCase();
  if (name.includes(query) || title.includes(query)) {
    return true;
  }
  return fuzzyIncludes(title, query, 0.4, 100) || fuzzyIncludes(name, query, 0.4, 100);
}

function matched(): Item[] {
  const query = state.query.toLowerCase().trim();
  return items.filter(
    (item) =>
      (!state.category || item.c === state.category) &&
      (!state.provider || item.p === state.provider) &&
      (!state.premium || item.p !== null) &&
      (!state.preview || item.v) &&
      (!query || matches(item, query)),
  );
}

const grid = document.querySelector<HTMLElement>("[data-cd-grid]");
const empty = document.querySelector<HTMLElement>("[data-cd-empty]");
const sentinel = document.querySelector<HTMLElement>("[data-cd-sentinel]");
const count = document.querySelector<HTMLElement>("[data-cd-count]");
const search = document.querySelector<HTMLInputElement>("[data-cd-search]");
const clear = document.querySelector<HTMLElement>("[data-cd-clear]");
const previewButton = document.querySelector<HTMLElement>("[data-cd-preview]");
const filters = [...document.querySelectorAll<HTMLElement>("[data-cd-filter]")];
const prototype = grid?.firstElementChild?.cloneNode(true);

function fill(card: HTMLElement, item: Item, position: number): void {
  const title = titleOf(item.n);
  const path = repoPath(item);
  card.querySelector("[data-cd-position]")?.setAttribute("content", String(position));
  const link = card.querySelector("[data-cd-link]");
  link?.setAttribute("href", `/claude-directory/${item.n}/`);
  link?.setAttribute("aria-label", title);
  const image = card.querySelector("[data-cd-img]");
  if (item.b) {
    image?.setAttribute("src", item.b);
  } else {
    image?.remove();
  }
  const heading = card.querySelector("[data-cd-title]");
  if (heading) {
    heading.textContent = title;
  }
  const pill = card.querySelector("[data-cd-cat]");
  if (pill && item.c) {
    pill.textContent = categoryLabel(item.c);
  } else {
    pill?.remove();
  }
  const copy = card.querySelector("[data-cd-copy]");
  if (item.r) {
    copy?.setAttribute("href", `${repo}/blob/main/${path}/prompt.md`);
    copy?.setAttribute("aria-label", `Copy prompt for ${item.n}`);
  } else {
    copy?.remove();
  }
  const download = card.querySelector("[data-cd-download]");
  const tree = `${repo}/tree/main/${path}`;
  download?.setAttribute(
    "href",
    `https://download-directory.github.io/?url=${encodeURIComponent(tree)}`,
  );
  download?.setAttribute("aria-label", `Download ${item.n}`);
}

function renderCount(total: number): void {
  if (!count) {
    return;
  }
  const strong = document.createElement("span");
  strong.className = "font-medium text-foreground";
  strong.textContent = String(total);
  const parts: Node[] = [strong, document.createTextNode(total === 1 ? " project" : " projects")];
  if (total !== items.length) {
    const rest = document.createElement("span");
    rest.textContent = ` of ${items.length}`;
    parts.push(rest);
  }
  count.replaceChildren(...parts);
}

function renderFilters(): void {
  for (const button of filters) {
    const key = button.dataset.cdFilter ?? "";
    let active = false;
    if (key === "all") {
      active = !(state.category || state.premium);
    } else if (key === "premium") {
      active = state.premium;
    } else if (key.startsWith("provider-")) {
      active = state.provider === key.slice("provider-".length);
    } else {
      active = state.category === key && !state.provider && !state.premium;
    }
    button.classList.remove(...(active ? idleFilter : activeFilter));
    button.classList.add(...(active ? activeFilter : idleFilter));
    const counter = button.lastElementChild;
    counter?.classList.toggle("text-background/70", active);
    counter?.classList.toggle("text-muted-foreground/70", !active);
  }
  if (previewButton) {
    previewButton.setAttribute("aria-pressed", String(state.preview));
    previewButton.classList.remove(...(state.preview ? previewOff : previewOn));
    previewButton.classList.add(...(state.preview ? previewOn : previewOff));
    const track = previewButton.lastElementChild;
    const knob = track?.firstElementChild;
    track?.classList.toggle("bg-background/30", state.preview);
    track?.classList.toggle("bg-muted-foreground/25", !state.preview);
    knob?.classList.toggle("translate-x-3", state.preview);
    knob?.classList.toggle("bg-background", state.preview);
    knob?.classList.toggle("bg-muted-foreground", !state.preview);
  }
  clear?.classList.toggle("hidden", !state.query);
}

const observer = new IntersectionObserver(
  (entries) => {
    if (entries[0]?.isIntersecting) {
      state.visible += loadStep;
      render();
    }
  },
  { rootMargin: "800px" },
);

let rendered: Item[] = [];

function render(): void {
  if (!(grid && prototype instanceof HTMLElement)) {
    return;
  }
  const list = matched();
  const shown = list.slice(0, state.visible);
  const keep = rendered.every((item, index) => shown[index] === item) ? rendered.length : 0;
  const cards = shown.slice(keep).map((item, index) => {
    const card = prototype.cloneNode(true);
    if (card instanceof HTMLElement) {
      fill(card, item, keep + index + 1);
    }
    return card;
  });
  if (keep > 0) {
    grid.append(...cards);
  } else {
    grid.replaceChildren(...cards);
  }
  rendered = shown;
  grid.classList.toggle("hidden", list.length === 0);
  empty?.classList.toggle("hidden", list.length > 0);
  renderCount(list.length);
  renderFilters();
  if (sentinel) {
    observer.unobserve(sentinel);
    if (state.visible < list.length) {
      observer.observe(sentinel);
    }
  }
}

function syncUrl(): void {
  const params = new URLSearchParams();
  if (state.query) {
    params.set("search", state.query);
  }
  if (state.category) {
    params.set("category", state.category);
  }
  if (state.provider) {
    params.set("provider", state.provider);
  }
  if (state.premium) {
    params.set("premium", "1");
  }
  if (state.preview) {
    params.set("preview", "1");
  }
  const query = params.toString();
  const path = globalThis.location.pathname;
  globalThis.history.replaceState(null, "", query ? `${path}?${query}` : path);
}

function readUrl(): void {
  const params = new URLSearchParams(globalThis.location.search);
  state.query = params.get("search") ?? "";
  state.category = params.get("category") ?? "";
  state.provider = params.get("provider") ?? "";
  state.premium = params.get("premium") === "1";
  state.preview = params.get("preview") === "1";
  state.visible = initialCount;
  if (search) {
    search.value = state.query;
  }
  render();
}

function scrollToResults(): void {
  const node = count?.parentElement;
  if (!node) {
    return;
  }
  const header =
    Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--header-height"),
    ) || 0;
  const target = Math.max(
    node.getBoundingClientRect().top + globalThis.scrollY - header * 16 - 16,
    0,
  );
  if (Math.abs(globalThis.scrollY - target) > 2000) {
    const direction = target > globalThis.scrollY ? -1 : 1;
    globalThis.scrollTo({ behavior: "auto", top: target + direction * 2000 });
  }
  globalThis.scrollTo({ behavior: "smooth", top: target });
}

function update(change: Partial<State>, scroll: boolean): void {
  Object.assign(state, change, { visible: initialCount });
  render();
  syncUrl();
  if (scroll) {
    scrollToResults();
  }
}

for (const button of filters) {
  button.addEventListener("click", () => {
    const key = button.dataset.cdFilter ?? "";
    if (key === "all") {
      update({ category: "", premium: false, provider: "" }, true);
    } else if (key === "premium") {
      update({ category: templatesCategory, premium: true, provider: "" }, true);
    } else if (key.startsWith("provider-")) {
      const provider = key.slice("provider-".length);
      update({ category: templatesCategory, premium: false, provider }, true);
    } else {
      update({ category: key, premium: false, provider: "" }, true);
    }
  });
}

previewButton?.addEventListener("click", () => update({ preview: !state.preview }, true));
search?.addEventListener("input", () => update({ query: search.value }, false));
clear?.addEventListener("click", () => {
  if (search) {
    search.value = "";
  }
  update({ query: "" }, false);
});

globalThis.addEventListener("popstate", readUrl);
globalThis.addEventListener("pageshow", readUrl);
readUrl();
