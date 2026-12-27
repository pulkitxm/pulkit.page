import { startPattern } from "./lib/pattern.ts";

function followHeadings(): void {
  const links = [...document.querySelectorAll<HTMLAnchorElement>(".contents a")];
  const headings = links.map((link) => document.getElementById(link.hash.slice(1)));
  if (links.length === 0) {
    return;
  }
  const mark = () => {
    const passed = headings.filter(
      (heading) => heading && heading.getBoundingClientRect().top < innerHeight * 0.35,
    ).length;
    for (const [index, link] of links.entries()) {
      link.classList.toggle("read", index < passed);
      if (index === passed - 1) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
}

const canvas = document.querySelector<HTMLCanvasElement>("canvas[data-pattern]");
if (canvas) {
  const show = startPattern(canvas);
  for (const link of document.querySelectorAll<HTMLElement>("a[data-pattern]")) {
    const swap = () => show(link.dataset.pattern ?? "");
    link.addEventListener("pointerenter", swap);
    link.addEventListener("focus", swap);
  }
}
followHeadings();
