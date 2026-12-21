import entries from "../../../apps/page/data/guestbook.json" with { type: "json" };

interface Entry {
  name: string;
  message: string;
  createdAt: string;
  avatar: string | null;
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function slug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s(),.]+/g, "-")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function avatar(entry: Entry, className: string, size: number): HTMLElement {
  if (!entry.avatar) {
    const initial = element(
      "span",
      `${className} flex items-center justify-center bg-muted font-medium text-muted-foreground`,
      entry.name.trim().slice(0, 1).toUpperCase(),
    );
    initial.setAttribute("role", "img");
    initial.setAttribute("aria-label", entry.name);
    return initial;
  }
  const image = element("img", className);
  image.src = entry.avatar;
  image.alt = entry.name;
  image.width = size;
  image.height = size;
  image.loading = "lazy";
  return image;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString("en-US", {
    day: "numeric",
    hour: "2-digit",
    hour12: false,
    minute: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function card(entry: Entry, last: boolean): HTMLElement {
  const id = slug(entry.name.split(" ")[0] ?? entry.name);
  const outer = element(
    "div",
    `screen-line-before relative py-4${last ? "" : " screen-line-after"}`,
  );
  outer.id = id;
  const box = element(
    "div",
    "rounded-xl border text-card-foreground shadow group bg-background transition-shadow hover:shadow-md",
  );
  const body = element("div", "p-6 py-3");
  const head = element(
    "div",
    "mb-3 flex items-start justify-between gap-2 sm:mb-4 sm:items-center sm:gap-3",
  );
  const who = element("div", "flex items-center gap-2 sm:gap-3");
  const ring = element(
    "div",
    "h-8 w-8 shrink-0 overflow-hidden rounded-full border-2 sm:h-10 sm:w-10 sm:border-4 border-transparent",
  );
  ring.append(avatar(entry, "h-full w-full rounded-full object-cover", 40));
  const meta = element("div", "min-w-0");
  const line = element("div", "flex flex-wrap items-baseline");
  const link = element("a", "truncate font-medium text-sm sm:text-base", entry.name);
  link.href = `/guestbook/#${id}`;
  line.append(link);
  meta.append(
    line,
    element("p", "text-muted-foreground text-xs sm:text-sm", formatDate(entry.createdAt)),
  );
  who.append(ring, meta);
  head.append(who, element("div", "flex shrink-0 gap-1 sm:gap-2"));
  body.append(head, element("p", "whitespace-pre-wrap text-sm sm:text-base", entry.message));
  box.append(body);
  outer.append(box);
  return outer;
}

function visibleAvatars(): number {
  const width = globalThis.innerWidth;
  if (width < 640) {
    return 3;
  }
  if (width < 768) {
    return 5;
  }
  if (width < 1024) {
    return 7;
  }
  return 10;
}

const sorted = [...(entries as Entry[])].sort(
  (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
);
const avatarRow = document.querySelector<HTMLElement>("[data-guestbook-avatars]");
const list = document.querySelector<HTMLElement>("[data-guestbook-list]");

function renderAvatars(): void {
  if (!avatarRow) {
    return;
  }
  const count = visibleAvatars();
  const nodes: HTMLElement[] = sorted.slice(0, count).map((entry, index) => {
    const image = avatar(
      entry,
      "relative h-8 w-8 rounded-full border-2 border-background sm:h-9 sm:w-9 md:h-10 md:w-10 dark:border-input/30",
      40,
    );
    image.style.marginLeft = index > 0 ? "-13px" : "0";
    image.style.zIndex = String(10 - index);
    return image;
  });
  if (sorted.length > count) {
    const more = element(
      "div",
      "relative flex h-8 w-8 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground sm:h-9 sm:w-9 md:h-10 md:w-10",
    );
    more.style.marginLeft = "-13px";
    more.style.zIndex = "0";
    more.append(element("span", "text-xs sm:text-sm", `+${sorted.length - count}`));
    nodes.push(more);
  }
  avatarRow.replaceChildren(...nodes);
}

if (list) {
  if (sorted.length === 0) {
    list.append(
      element("p", "text-muted-foreground", "Be the first to leave a message in my guestbook!"),
    );
  } else {
    list.append(...sorted.map((entry, index) => card(entry, index === sorted.length - 1)));
  }
}
renderAvatars();
globalThis.addEventListener("resize", renderAvatars);
const hash = globalThis.location.hash.slice(1);
if (hash) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "center" }),
    ),
  );
}
