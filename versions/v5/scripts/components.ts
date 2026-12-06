import { initDemos } from "./demos/index.ts";
import { initTabs } from "./lib/tabs.ts";

const svgNs = "http://www.w3.org/2000/svg";
const pmKey = "preferred-package-manager";
const sidebarKey = "component-registry-sidebar-scroll-y";

function checkIcon(): SVGSVGElement {
  const svg = document.createElementNS(svgNs, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "lucide lucide-check size-3.5");
  const path = document.createElementNS(svgNs, "path");
  path.setAttribute("d", "M20 6 9 17l-5-5");
  svg.append(path);
  return svg;
}

function visibleCode(button: HTMLElement): string {
  if (button.dataset.copyText !== undefined) {
    return button.dataset.copyText;
  }
  let node: HTMLElement | null = button.parentElement;
  while (node) {
    const blocks = [...node.querySelectorAll<HTMLElement>("pre")].filter(
      (pre) => !pre.classList.contains("hidden"),
    );
    const first = blocks[0];
    if (first) {
      return first.textContent ?? "";
    }
    node = node.parentElement;
  }
  return "";
}

function initCopyButtons(): void {
  for (const button of document.querySelectorAll<HTMLElement>("[data-copy]")) {
    const icon = button.querySelector("svg");
    const label = button.getAttribute("aria-label") ?? "Copy to clipboard";
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(visibleCode(button));
      } catch {
        return;
      }
      const check = checkIcon();
      icon?.replaceWith(check);
      button.setAttribute("aria-label", "Copied");
      setTimeout(() => {
        if (icon) {
          check.replaceWith(icon);
        }
        button.setAttribute("aria-label", label);
      }, 1500);
    });
  }
}

function readPm(): string {
  try {
    const stored = localStorage.getItem(pmKey);
    return stored ? String(JSON.parse(stored)) : "bun";
  } catch {
    return "bun";
  }
}

function showPm(pm: string): void {
  for (const button of document.querySelectorAll<HTMLElement>("[data-pm]")) {
    const active = button.dataset.pm === pm;
    button.classList.toggle("bg-background", active);
    button.classList.toggle("text-foreground", active);
    button.classList.toggle("shadow-sm", active);
    button.classList.toggle("text-muted-foreground", !active);
    button.classList.toggle("hover:text-foreground", !active);
  }
  for (const block of document.querySelectorAll<HTMLElement>("[data-pm-code]")) {
    block.classList.toggle("hidden", block.dataset.pmCode !== pm);
  }
}

function initPackageManagers(): void {
  for (const button of document.querySelectorAll<HTMLElement>("[data-pm]")) {
    button.addEventListener("click", () => {
      const pm = button.dataset.pm ?? "bun";
      try {
        localStorage.setItem(pmKey, JSON.stringify(pm));
      } catch {
        showPm(pm);
        return;
      }
      showPm(pm);
    });
  }
  showPm(readPm());
}

function initCollapsibles(): void {
  for (const button of document.querySelectorAll<HTMLElement>("[data-expand]")) {
    button.addEventListener("click", () => {
      const overlay = button.parentElement;
      const box = overlay?.parentElement;
      const scroller = box?.querySelector<HTMLElement>("[data-collapsible]");
      if (scroller) {
        scroller.style.maxHeight = "none";
        scroller.classList.remove("overflow-y-hidden");
      }
      overlay?.remove();
    });
  }
}

function initCopyPage(): void {
  const button = document.querySelector<HTMLElement>("[data-copy-page]");
  if (!button) {
    return;
  }
  let markdown: string | null = null;
  fetch(button.dataset.copyPage ?? "")
    .then((response) => (response.ok ? response.text() : null))
    .then((text) => {
      markdown = text;
    })
    .catch(() => {
      markdown = null;
    });
  const idle = button.querySelector<HTMLElement>("[data-swap=idle]");
  const done = button.querySelector<HTMLElement>("[data-swap=done]");
  const swap = (copied: boolean) => {
    idle?.classList.toggle("opacity-100", !copied);
    idle?.classList.toggle("opacity-0", copied);
    idle?.classList.toggle("absolute", copied);
    done?.classList.toggle("opacity-100", copied);
    done?.classList.toggle("opacity-0", !copied);
    done?.classList.toggle("absolute", !copied);
  };
  button.addEventListener("click", async () => {
    if (!markdown) {
      return;
    }
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      return;
    }
    swap(true);
    setTimeout(() => swap(false), 2000);
  });
}

function initMenu(): void {
  const toggle = document.querySelector<HTMLElement>(
    "[data-menu-toggle][aria-controls=copy-page-menu]",
  );
  const menu = document.querySelector<HTMLElement>("#copy-page-menu");
  if (!(toggle && menu)) {
    return;
  }
  const setOpen = (open: boolean) => {
    if (open === (toggle.dataset.state === "open")) {
      return;
    }
    toggle.setAttribute("aria-expanded", String(open));
    toggle.dataset.state = open ? "open" : "closed";
    if (open) {
      menu.classList.remove("hidden");
      menu.animate(
        [
          { opacity: 0, transform: "translateY(-0.5rem) scale(0.95)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 150, easing: "ease" },
      );
      return;
    }
    menu
      .animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.95)" }], {
        duration: 150,
        easing: "ease",
      })
      .finished.then(() => {
        if (toggle.dataset.state === "closed") {
          menu.classList.add("hidden");
        }
      });
  };
  for (const link of menu.querySelectorAll("a")) {
    link.addEventListener("click", () => setOpen(false));
  }
  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(toggle.dataset.state !== "open");
  });
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Node && menu.contains(event.target))) {
      setOpen(false);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setOpen(false);
    }
  });
}

function initToc(): void {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-toc] a[href^='#']")];
  if (links.length === 0) {
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          for (const link of links) {
            link.dataset.active = String(link.getAttribute("href") === `#${entry.target.id}`);
          }
        }
      }
    },
    { rootMargin: "0% 0% -80% 0%" },
  );
  for (const link of links) {
    const target = document.getElementById((link.getAttribute("href") ?? "").slice(1));
    if (target) {
      observer.observe(target);
    }
  }
}

function initSidebar(): void {
  const scroller = document.querySelector<HTMLElement>("[data-sidebar=group] > div");
  if (!scroller) {
    return;
  }
  try {
    scroller.scrollTop = Number(sessionStorage.getItem(sidebarKey) ?? 0);
  } catch {
    scroller.scrollTop = 0;
  }
  scroller.addEventListener("scroll", () => {
    try {
      sessionStorage.setItem(sidebarKey, String(scroller.scrollTop));
    } catch {
      scroller.removeAttribute("data-scroll");
    }
  });
}

initDemos();
initTabs();
initCopyButtons();
initPackageManagers();
initCollapsibles();
initCopyPage();
initMenu();
initToc();
initSidebar();
