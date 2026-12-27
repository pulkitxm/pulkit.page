interface Entry {
  title: string;
  note: string;
  kind: string;
  href: string;
  words: string;
}

const pages: Entry[] = [
  { title: "Builds", note: "Everything I made", kind: "Page", href: "/builds/", words: "projects" },
  { title: "Writing", note: "All posts", kind: "Page", href: "/writing/", words: "blog" },
  { title: "About", note: "Who I am", kind: "Page", href: "/about/", words: "contact" },
];

function score(entry: Entry, terms: readonly string[]): number {
  const title = entry.title.toLowerCase();
  const rest = `${entry.note} ${entry.kind} ${entry.words}`.toLowerCase();
  let total = 0;
  for (const term of terms) {
    const place = title.indexOf(term);
    if (place === 0) {
      total += 8;
    } else if (place > 0) {
      total += title[place - 1] === " " ? 6 : 3;
    } else if (rest.includes(term)) {
      total += 1;
    } else {
      return 0;
    }
  }
  return total;
}

function createDialog(): HTMLDialogElement {
  const dialog = document.createElement("dialog");
  dialog.className = "finder";
  dialog.setAttribute("aria-label", "Search");
  dialog.innerHTML = `<input type="search" role="combobox" aria-label="Search builds and posts" aria-expanded="true" aria-controls="found" placeholder="Search builds and posts" autocomplete="off" spellcheck="false" /><ul id="found" role="listbox" aria-label="Results"></ul>`;
  document.body.append(dialog);
  return dialog;
}

function row(entry: Entry, index: number): HTMLLIElement {
  const item = document.createElement("li");
  item.id = `found-${index}`;
  item.role = "option";
  const link = document.createElement("a");
  link.href = entry.href;
  link.tabIndex = -1;
  for (const [tag, text] of [
    ["strong", entry.title],
    ["span", entry.note],
    ["small", entry.kind],
  ] as const) {
    const part = document.createElement(tag);
    part.textContent = text;
    link.append(part);
  }
  item.append(link);
  return item;
}

export async function openFinder(): Promise<void> {
  const known = document.querySelector<HTMLDialogElement>(".finder");
  if (known) {
    known.showModal();
    return;
  }
  const dialog = createDialog();
  const input = dialog.querySelector("input");
  const list = dialog.querySelector("ul");
  if (!(input && list)) {
    return;
  }
  let entries = pages;
  let active = 0;
  const mark = (index: number) => {
    const items = [...list.children];
    active = items.length === 0 ? 0 : (index + items.length) % items.length;
    for (const [place, item] of items.entries()) {
      item.ariaSelected = String(place === active);
    }
    input.setAttribute("aria-activedescendant", `found-${active}`);
    items[active]?.scrollIntoView({ block: "nearest" });
  };
  const search = () => {
    const terms = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    const found = entries
      .map((entry) => ({ entry, points: terms.length === 0 ? 1 : score(entry, terms) }))
      .filter(({ points }) => points > 0)
      .sort((left, right) => right.points - left.points)
      .slice(0, 9);
    list.replaceChildren(...found.map(({ entry }, index) => row(entry, index)));
    mark(0);
  };
  input.addEventListener("input", search);
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      mark(active + (event.key === "ArrowDown" ? 1 : -1));
    } else if (event.key === "Enter") {
      list.children[active]?.querySelector("a")?.click();
    }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    input.value = "";
    search();
  });
  search();
  dialog.showModal();
  const response = await fetch("/search.json");
  entries = [...pages, ...((await response.json()) as Entry[])];
  search();
}
