const desktopWidth = 1000;

function applyMenu(nav: HTMLElement, open: boolean): void {
  if (globalThis.innerWidth < desktopWidth) {
    nav.style.top = open ? "60px" : "65px";
    nav.style.opacity = open ? "1" : "0";
  }
}

export function setupMenu(): void {
  const burger = document.querySelector<HTMLButtonElement>("[data-burger]");
  const nav = document.querySelector<HTMLElement>("[data-menu]");
  if (!(burger && nav)) {
    return;
  }
  const setOpen = (open: boolean) => {
    burger.setAttribute("aria-expanded", String(open));
    applyMenu(nav, open);
  };
  requestAnimationFrame(() => {
    requestAnimationFrame(() => applyMenu(nav, false));
  });
  burger.addEventListener("click", () => {
    setOpen(burger.getAttribute("aria-expanded") !== "true");
  });
  for (const link of nav.querySelectorAll("[data-nav-link]")) {
    link.addEventListener("click", () => setOpen(false));
  }
}
