const pageSize = 24;

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing ${selector}`);
  }
  return element;
}

const input = find<HTMLInputElement>("[data-directory-query]");
const clear = find<HTMLButtonElement>("[data-directory-clear]");
const status = find<HTMLElement>("[data-directory-status]");
const everything = status.innerHTML;
const empty = find<HTMLElement>("[data-directory-empty]");
const pager = find<HTMLElement>("[data-directory-pages]");
const filters = [...document.querySelectorAll<HTMLButtonElement>("[data-filter]")];
const cards = [...document.querySelectorAll<HTMLElement>("[data-card]")].map((card) => ({
  card,
  category: card.querySelector("[data-card-category]")?.textContent ?? "",
  words: card.querySelector("[data-card-link]")?.textContent?.toLowerCase() ?? "",
}));
let category = "All";
let page = 1;

function copy(selector: string): Element {
  const element = find<HTMLTemplateElement>(selector).content.firstElementChild?.cloneNode(true);
  if (!(element instanceof Element)) {
    throw new Error(`Empty ${selector}`);
  }
  return element;
}

function scrollToResults(): void {
  const top = status.getBoundingClientRect().top + scrollY - 16;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollTo({ top, behavior: still ? "instant" : "smooth" });
}

function pageButton(target: number, label = String(target)): Element {
  const button = copy("[data-page-link]");
  button.textContent = label;
  button.addEventListener("click", () => {
    page = target;
    show();
    scrollToResults();
  });
  return button;
}

function drawPages(total: number): void {
  pager.replaceChildren();
  if (total < 2) {
    return;
  }
  const nav = copy("[data-page-nav]");
  if (page > 1) {
    nav.append(pageButton(page - 1, "Prev"));
  }
  let last = 0;
  for (let number = 1; number <= total; number++) {
    if (number !== 1 && number !== total && Math.abs(number - page) > 1) {
      continue;
    }
    if (number - last > 1) {
      nav.append(copy("[data-page-gap]"));
    }
    const button = pageButton(number);
    if (number === page) {
      button.setAttribute("aria-current", "page");
    }
    nav.append(button);
    last = number;
  }
  if (page < total) {
    nav.append(pageButton(page + 1, "Next"));
  }
  pager.append(nav);
}

function show(): void {
  const query = input.value.trim().toLowerCase();
  const found = cards.filter(
    (item) => (category === "All" || item.category === category) && item.words.includes(query),
  );
  const visible = new Set(found.slice((page - 1) * pageSize, page * pageSize));
  for (const item of cards) {
    item.card.hidden = !visible.has(item);
  }
  if (query === "" && category === "All") {
    status.innerHTML = everything;
  } else {
    status.textContent = `${found.length} ${found.length === 1 ? "project" : "projects"} of ${cards.length}`;
  }
  empty.hidden = found.length > 0;
  clear.hidden = query === "";
  drawPages(Math.ceil(found.length / pageSize));
}

function restart(): void {
  page = 1;
  show();
}

input.addEventListener("input", restart);
clear.addEventListener("click", () => {
  input.value = "";
  input.focus();
  restart();
});
for (const filter of filters) {
  filter.addEventListener("click", () => {
    category = filter.querySelector("span")?.textContent ?? "All";
    for (const other of filters) {
      other.setAttribute("aria-pressed", String(other === filter));
    }
    restart();
    scrollToResults();
  });
}
show();
