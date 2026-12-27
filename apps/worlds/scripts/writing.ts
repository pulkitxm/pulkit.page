import { hush, say } from "./lib/notch.ts";

function followReading(article: HTMLElement): void {
  const links = [...document.querySelectorAll<HTMLAnchorElement>(".contents a")];
  const headings = links.map((link) => document.getElementById(link.hash.slice(1)));
  const minutes = [...document.querySelectorAll<HTMLElement>("[data-minutes] i")];
  let section = -1;
  let quiet: ReturnType<typeof setTimeout> | undefined;
  const mark = () => {
    const box = article.getBoundingClientRect();
    const read = Math.min(1, Math.max(0, (innerHeight * 0.6 - box.top) / box.height));
    for (const [index, minute] of minutes.entries()) {
      minute.classList.toggle("read", index < Math.round(read * minutes.length));
    }
    const passed =
      headings.filter((entry) => {
        const top = entry?.getBoundingClientRect().top;
        return top !== undefined && top < innerHeight * 0.35;
      }).length - 1;
    if (passed === section) {
      return;
    }
    section = passed;
    for (const [index, link] of links.entries()) {
      link.classList.toggle("read", index < passed);
      link.toggleAttribute("aria-current", index === passed);
    }
    clearTimeout(quiet);
    const heading = headings[passed]?.textContent;
    if (heading) {
      say(heading);
      quiet = setTimeout(hush, 1800);
    } else {
      hush();
    }
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
}

const post = document.querySelector<HTMLElement>(".article");
if (post) {
  followReading(post);
}
