import { type SearchItem, searchContent } from "./fuzzy.ts";
import { setTheme, type ThemeChoice } from "./theme.ts";

interface PaletteItem extends SearchItem {
  url: string;
  icon: string;
  external?: boolean;
  themeValue?: ThemeChoice;
  contactTab?: "message" | "schedule";
}

interface PaletteData {
  icons: Record<string, string>;
  items: PaletteItem[];
}

const order = [
  "Page",
  "Contact",
  "Social",
  "Settings",
  "Blog",
  "Component",
  "Experience",
  "Project",
  "Theme",
];
const groupClass =
  "overflow-hidden p-1 text-foreground **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground **:[[cmdk-group-heading]]:text-xs";
const itemClass =
  "relative flex cursor-pointer select-none items-center gap-3 border-transparent border-l-2 px-4 py-3 text-sm outline-none hover:bg-gray-50 data-[disabled=true]:pointer-events-none data-[selected=true]:border-l-primary data-[selected=true]:bg-primary/10 data-[selected=true]:text-primary data-[disabled=true]:opacity-50 dark:data-[selected=true]:bg-primary/20 dark:hover:bg-gray-900 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0 data-[selected=true]:[&_svg]:text-primary";

let data: PaletteData | undefined;
let loading: Promise<PaletteData> | undefined;

function load(): Promise<PaletteData> {
  loading ??= fetch("/assets/data/command-palette.json")
    .then((response) => response.json() as Promise<PaletteData>)
    .then((value) => {
      data = value;
      return value;
    });
  return loading;
}

function el(tag: string, className?: string, text?: string): HTMLElement {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

export function initPalette(): void {
  const overlay = document.querySelector<HTMLElement>("[data-palette-overlay]");
  const dialog = document.querySelector<HTMLElement>("[data-palette-dialog]");
  const input = document.querySelector<HTMLInputElement>("[data-palette-input]");
  const list = document.querySelector<HTMLElement>("[data-palette-list]");
  const sizer = document.querySelector<HTMLElement>("[data-palette-sizer]");
  if (!(overlay && dialog && input && list && sizer)) {
    return;
  }
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-label", "Suggestions");
  let open = false;
  let options: HTMLElement[] = [];
  let selected = 0;
  let lastFocus: Element | null = null;

  const select = (index: number, scroll: boolean) => {
    options[selected]?.setAttribute("data-selected", "false");
    options[selected]?.setAttribute("aria-selected", "false");
    selected = index;
    const option = options[selected];
    if (!option) {
      return;
    }
    option.setAttribute("data-selected", "true");
    option.setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", option.id);
    if (scroll) {
      option.scrollIntoView({ block: "nearest" });
    }
  };

  const close = () => {
    open = false;
    overlay.classList.add("hidden");
    dialog.classList.add("hidden");
    document.body.style.removeProperty("overflow");
    document.body.style.removeProperty("margin-right");
    if (lastFocus instanceof HTMLElement) {
      lastFocus.focus();
    }
  };

  const choose = (item: PaletteItem) => {
    close();
    if (item.themeValue) {
      setTheme(item.themeValue);
      return;
    }
    if (item.contactTab) {
      sessionStorage.setItem("contact-tab", item.contactTab);
      if (globalThis.location.pathname.startsWith("/contact")) {
        document.dispatchEvent(new CustomEvent("contact-tab", { detail: item.contactTab }));
        return;
      }
    }
    if (item.external) {
      globalThis.open(item.url, "_blank", "noopener,noreferrer");
      return;
    }
    globalThis.location.href = item.url;
  };

  const render = () => {
    if (!data) {
      return;
    }
    const query = input.value;
    const results = query.trim() ? searchContent(query, data.items) : data.items;
    const groups = new Map<string, PaletteItem[]>();
    for (const item of results) {
      const group = groups.get(item.category) ?? [];
      group.push(item);
      groups.set(item.category, group);
    }
    if (!query.trim()) {
      for (const name of ["Blog", "Component"]) {
        const group = groups.get(name);
        if (group) {
          groups.set(name, group.slice(0, 5));
        }
      }
    }
    sizer.replaceChildren();
    options = [];
    if (results.length === 0) {
      const empty = el("div", "py-6 text-center text-sm", "No results found.");
      empty.setAttribute("cmdk-empty", "");
      empty.setAttribute("role", "presentation");
      sizer.append(empty);
    }
    for (const name of order) {
      const items = groups.get(name);
      if (!items?.length) {
        continue;
      }
      const group = el("div", groupClass);
      group.setAttribute("cmdk-group", "");
      group.setAttribute("role", "presentation");
      const heading = el("div", undefined, name);
      heading.setAttribute("cmdk-group-heading", "");
      heading.setAttribute("aria-hidden", "true");
      const body = el("div");
      body.setAttribute("cmdk-group-items", "");
      body.setAttribute("role", "group");
      body.setAttribute("aria-label", name);
      for (const item of items) {
        const option = el("div", itemClass);
        option.id = `command-${options.length}`;
        option.setAttribute("cmdk-item", "");
        option.setAttribute("role", "option");
        option.setAttribute("data-selected", "false");
        option.setAttribute("aria-selected", "false");
        option.insertAdjacentHTML("beforeend", data.icons[item.icon] ?? "");
        option.append(el("span", undefined, item.title));
        if (item.external) {
          option.append(el("span", "ml-auto text-muted-foreground text-xs", "↗"));
        }
        const index = options.length;
        option.addEventListener("pointermove", () => {
          if (selected !== index) {
            select(index, false);
          }
        });
        option.addEventListener("click", () => choose(item));
        options.push(option);
        body.append(option);
      }
      group.append(heading, body);
      sizer.append(group);
    }
    selected = 0;
    select(0, false);
    list.scrollTop = 0;
  };

  const show = () => {
    open = true;
    lastFocus = document.activeElement;
    const gap = globalThis.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (gap > 0) {
      document.body.style.marginRight = `${gap}px`;
    }
    input.value = "";
    overlay.classList.remove("hidden");
    dialog.classList.remove("hidden");
    input.focus();
    if (data) {
      render();
    } else {
      load()
        .then(render)
        .catch(() => undefined);
    }
  };

  const toggle = () => {
    if (open) {
      close();
    } else {
      show();
    }
  };

  document.addEventListener("keydown", (event) => {
    if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      toggle();
      return;
    }
    if (open && event.key === "Escape") {
      event.preventDefault();
      close();
    }
  });
  for (const button of document.querySelectorAll<HTMLElement>("[data-palette-open]")) {
    button.addEventListener("click", toggle);
  }
  overlay.addEventListener("click", close);
  dialog.addEventListener("pointerdown", (event) => {
    if (event.target === dialog) {
      close();
    }
  });
  input.addEventListener("input", render);
  input.addEventListener("keydown", (event) => {
    if (options.length === 0) {
      return;
    }
    if (event.key === "ArrowDown" || (event.ctrlKey && (event.key === "n" || event.key === "j"))) {
      event.preventDefault();
      select((selected + 1) % options.length, true);
    } else if (
      event.key === "ArrowUp" ||
      (event.ctrlKey && (event.key === "p" || event.key === "k"))
    ) {
      event.preventDefault();
      select((selected - 1 + options.length) % options.length, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      select(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      select(options.length - 1, true);
    } else if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      options[selected]?.click();
    }
  });
}
