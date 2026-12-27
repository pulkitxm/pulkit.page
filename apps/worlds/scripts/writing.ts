import { hush, say } from "./lib/notch.ts";

function followReading(article: HTMLElement): void {
  const rail = document.querySelector<HTMLElement>(".rail");
  const top = document.querySelector<HTMLElement>(".page-top, .banner");
  const links = [...document.querySelectorAll<HTMLAnchorElement>(".contents a")];
  const headings = links.map((link) => document.getElementById(link.hash.slice(1)));
  const tiles = [...document.querySelectorAll<HTMLElement>(".rail [data-minutes] i")];
  const percent = document.querySelector("[data-read]");

  const mark = () => {
    const box = article.getBoundingClientRect();
    const read = Math.min(1, Math.max(0, (innerHeight * 0.6 - box.top) / box.height));
    for (const [index, tile] of tiles.entries()) {
      tile.classList.toggle("read", index < Math.round(read * tiles.length));
    }
    percent?.replaceChildren(`${Math.round(read * 100)}% read`);
    const passed = headings.findLastIndex(
      (heading) => (heading?.getBoundingClientRect().top ?? innerHeight) < innerHeight * 0.35,
    );
    const group = links[passed]?.dataset.group;
    for (const [index, link] of links.entries()) {
      link.ariaCurrent = index === passed ? "true" : null;
      link.parentElement?.classList.toggle("open", link.dataset.group === group);
    }
    rail?.classList.toggle("titled", (top?.getBoundingClientRect().bottom ?? 1) < 60);
  };
  addEventListener("scroll", mark, { passive: true });
  addEventListener("resize", mark);
  mark();

  const sectionAt = (share: number) => {
    const box = article.getBoundingClientRect();
    const line = box.top + box.height * share + 2;
    return headings.findLast((heading) => (heading?.getBoundingClientRect().top ?? 0) < line);
  };
  for (const [index, tile] of tiles.entries()) {
    const share = (index + 0.5) / tiles.length;
    tile.addEventListener("pointermove", () => {
      say(`Minute ${index + 1}`, sectionAt(share)?.textContent ?? "The start");
    });
    tile.addEventListener("pointerleave", hush);
    tile.addEventListener("click", () => {
      const { top: start, height } = article.getBoundingClientRect();
      scrollTo({ top: scrollY + start + (height * index) / tiles.length - 90, behavior: "smooth" });
    });
  }
}

const post = document.querySelector<HTMLElement>(".article");
if (post) {
  followReading(post);
}
