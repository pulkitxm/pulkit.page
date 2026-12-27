import { announce, hush } from "./notch.ts";
import { sites } from "./sites.ts";
import { still } from "./surface.ts";
import { thumbnailStyle } from "./tiles.ts";

export interface Entry {
  title: string;
  note: string;
  group: string;
  href: string;
  words?: string;
  text?: string;
  asks?: boolean;
  tile?: number;
  first?: boolean;
}

interface Prepared {
  entry: Entry;
  title: string;
  rest: string;
  text: string;
}

const icons: Readonly<Record<string, string>> = {
  Pages: "M2 1h6v2h2v8H2zM4 5v1h4V5zM4 7v1h4V7z",
  Writing: "M1 2h10v2H1zM1 5h10v2H1zM1 8h6v2H1z",
  Experience: "M4 1h4v2h3v3H1V3h3zM5 2v1h2V2zM1 7h10v4H1z",
  Events: "M2 1h2v1h4V1h2v1h1v9H1V2h1zM2 5v5h8V5zM3 6h2v2H3z",
  Actions: "M6 0h2v4h2v2H8v2H6v2H4v2H3V7H1V5h2V3h2V1h1z",
};
const order = ["Pages", "Projects", "Writing", "Experience", "Events", "Sections", "Actions"];
const actions: Entry[] = [
  {
    title: "Book a call",
    note: "Thirty minutes, free",
    group: "Actions",
    href: "https://cal.com/pulkitxm",
    words: "hire meet talk",
    first: true,
  },
  {
    title: "Copy my email",
    note: "me@pulkit.page",
    group: "Actions",
    href: "#copy-email",
    words: "contact mail",
    first: true,
  },
  {
    title: "Switch between light and dark",
    note: "Remembered on this device",
    group: "Actions",
    href: "#theme",
    words: "theme mode night",
  },
  {
    title: "GitHub",
    note: "pulkitxm",
    group: "Actions",
    href: "https://github.com/pulkitxm",
    words: "code source",
  },
  {
    title: "X",
    note: "@puulkit",
    group: "Actions",
    href: "https://x.com/puulkit",
    words: "twitter",
  },
];

function plain(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function spaced(text: string): string {
  return ` ${plain(text).replace(/[^\p{L}\p{N}.+#]+/gu, " ")}`;
}

function prepare(entry: Entry): Prepared {
  return {
    entry,
    title: spaced(entry.title),
    rest: spaced(`${entry.note} ${entry.group} ${entry.words ?? ""}`),
    text: ` ${entry.text ?? ""}`,
  };
}

function score({ entry, title, rest, text }: Prepared, terms: readonly string[]): number {
  const section = entry.group === "Sections";
  let total = 0;
  let named = false;
  for (const term of terms) {
    const word = ` ${term}`;
    if (title.includes(word)) {
      named = true;
      total += title.startsWith(word) ? 8 : 6;
    } else if (rest.includes(word)) {
      total += 2;
    } else if (title.includes(term)) {
      named = true;
      total += 3;
    } else if (term.length > 3 && text.includes(word)) {
      total += 1;
    } else {
      return 0;
    }
  }
  if (section) {
    return named ? total / 2 : 0;
  }
  return title.trim() === terms.join(" ") ? total + 8 : total;
}

function asked({ entry, title, rest }: Prepared, terms: readonly string[]): Entry {
  if (!entry.asks || terms.every((term) => `${title}${rest}`.includes(` ${term}`))) {
    return entry;
  }
  return {
    ...entry,
    note: `Search it for ${terms.join(" ")}`,
    href: `${entry.href}?q=${encodeURIComponent(terms.join(" "))}`,
  };
}

function choose(entries: readonly Prepared[], words: string): Entry[] {
  const terms = spaced(words).split(" ").filter(Boolean);
  if (terms.length === 0) {
    return entries.map(({ entry }) => entry).filter((entry) => entry.first);
  }
  const found = entries
    .map((item) => ({ entry: asked(item, terms), points: score(item, terms) }))
    .filter(({ points }) => points > 0)
    .sort((left, right) => right.points - left.points)
    .filter(({ points }, _, [best]) => points >= (best?.points ?? 0) / 8)
    .slice(0, 16);
  const groups = [...new Set(found.map(({ entry }) => entry.group))];
  return groups.flatMap((group) =>
    found.filter(({ entry }) => entry.group === group).map(({ entry }) => entry),
  );
}

function createDialog(): HTMLDialogElement {
  const dialog = document.createElement("dialog");
  dialog.className = "finder";
  dialog.setAttribute("aria-label", "Search");
  dialog.innerHTML = `<div class="finder-panel"><input type="search" role="combobox" aria-label="Search the site" aria-expanded="true" aria-controls="found" placeholder="Search" autocomplete="off" spellcheck="false" autofocus /><div class="found"><div class="pill"></div><ul id="found" role="listbox" aria-label="Results"></ul></div></div>`;
  document.body.append(dialog);
  return dialog;
}

function createRow(entry: Entry): HTMLLIElement {
  const item = document.createElement("li");
  item.role = "option";
  item.dataset.key = entry.group + entry.href;
  const link = document.createElement("a");
  link.href = entry.href;
  link.tabIndex = -1;
  if (entry.href.startsWith("http") && !sites.has(link.host)) {
    [link.target, link.rel] = ["_blank", "noopener"];
  }
  const icon = document.createElement("i");
  if (entry.tile === undefined) {
    icon.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true"><path fill-rule="evenodd" d="${icons[entry.group] ?? icons.Pages}" /></svg>`;
  } else {
    icon.style.background = thumbnailStyle(entry.tile, 32);
  }
  link.append(icon);
  for (const [tag, text] of [
    ["strong", entry.title],
    ["span", entry.note],
    ["small", entry.group === "Actions" ? "Run" : "Open"],
  ] as const) {
    const part = document.createElement(tag);
    part.textContent = text;
    link.append(part);
  }
  item.append(link);
  return item;
}

function createHeading(group: string): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "group";
  item.role = "presentation";
  item.dataset.key = group;
  item.textContent = group;
  return item;
}

async function run(address: string): Promise<void> {
  if (address === "#copy-email") {
    await navigator.clipboard.writeText("me@pulkit.page");
    announce("Email copied", "me@pulkit.page");
    setTimeout(hush, 1800);
  } else {
    document.querySelector<HTMLButtonElement>("[data-theme-toggle]")?.click();
  }
}

function slide(list: HTMLElement, before: ReadonlyMap<string, number>, opening: boolean): void {
  if (still) {
    return;
  }
  for (const [index, item] of ([...list.children] as HTMLElement[]).entries()) {
    const from = before.get(item.dataset.key ?? "");
    const timing = {
      duration: from === undefined ? 340 : 420,
      delay: opening ? 70 + index * 16 : 0,
      easing: "cubic-bezier(0.2, 0.9, 0.25, 1)",
      fill: "backwards",
    } as const;
    item.animate(
      from === undefined
        ? [{ opacity: 0, transform: "translateY(10px) scale(0.98)" }, {}]
        : [{ transform: `translateY(${from - item.offsetTop}px)` }, {}],
      timing,
    );
  }
}

function createFinder(): () => void {
  const dialog = createDialog();
  const input = dialog.querySelector("input");
  const list = dialog.querySelector("ul");
  const view = dialog.querySelector<HTMLElement>(".found");
  const pill = dialog.querySelector<HTMLElement>(".pill");
  if (!(input && list && view && pill)) {
    throw new Error("The search panel is incomplete");
  }
  let entries = actions.map(prepare);
  let loading: Promise<void> | undefined;
  let loaded = false;
  let active = 0;
  const options = () => [...list.querySelectorAll<HTMLElement>("[role=option]")];

  const mark = (index: number, scroll = true) => {
    const items = options();
    active = items.length === 0 ? 0 : (index + items.length) % items.length;
    for (const [place, item] of items.entries()) {
      item.ariaSelected = String(place === active);
    }
    const item = items[active];
    pill.hidden = !item;
    input.setAttribute("aria-activedescendant", item?.id ?? "");
    if (!item) {
      return;
    }
    pill.style.translate = `0 ${item.offsetTop}px`;
    if (scroll && active === 0) {
      view.scrollTo({ top: 0 });
    } else if (scroll) {
      item.scrollIntoView({ block: "nearest" });
    }
  };

  const search = (opening = false) => {
    const before = new Map(
      opening
        ? []
        : ([...list.children] as HTMLElement[]).map((item): [string, number] => [
            item.dataset.key ?? "",
            item.offsetTop,
          ]),
    );
    const found = choose(entries, input.value);
    const rows: HTMLLIElement[] = [];
    let group = "";
    for (const [index, entry] of found.entries()) {
      if (entry.group !== group) {
        group = entry.group;
        rows.push(createHeading(group));
      }
      const row = createRow(entry);
      row.id = `found-${index}`;
      rows.push(row);
    }
    if (rows.length === 0) {
      rows.push(createHeading(loaded ? "Nothing matches" : "Loading"));
    }
    list.replaceChildren(...rows);
    view.style.height = `${list.offsetHeight}px`;
    mark(0);
    slide(list, before, opening);
  };

  const load = () => {
    if (loaded || loading) {
      return;
    }
    loading = fetch("/search.json")
      .then((response) => response.json())
      .then((more: Entry[]) => {
        loaded = true;
        entries = [...more, ...actions]
          .sort((left, right) => order.indexOf(left.group) - order.indexOf(right.group))
          .map(prepare);
        search(input.value === "");
      })
      .catch(() => {
        loading = undefined;
      });
  };

  document.addEventListener("arrive", () => dialog.close());
  input.addEventListener("input", () => {
    load();
    search();
  });
  list.addEventListener("pointermove", (event) => {
    const item = (event.target as Element).closest<HTMLElement>("[role=option]");
    const index = item ? options().indexOf(item) : -1;
    if (index >= 0 && index !== active) {
      mark(index, false);
    }
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      mark(active + (event.key === "ArrowDown" ? 1 : -1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      options()[active]?.querySelector("a")?.click();
    }
  });
  dialog.addEventListener("click", async (event) => {
    const link = (event.target as Element).closest("a");
    const address = link?.getAttribute("href") ?? "";
    if (event.target === dialog) {
      dialog.close();
    } else if (address.startsWith("#")) {
      event.preventDefault();
      dialog.close();
      await run(address);
    } else if (link?.target) {
      dialog.close();
    }
  });
  return () => {
    input.value = "";
    dialog.showModal();
    search(true);
    load();
  };
}

let open: ReturnType<typeof createFinder> | undefined;

export function toggleFinder(): void {
  const dialog = document.querySelector<HTMLDialogElement>(".finder");
  if (dialog?.open) {
    dialog.close();
    return;
  }
  open ??= createFinder();
  open();
}
