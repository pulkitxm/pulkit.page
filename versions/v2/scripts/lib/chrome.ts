import { startLoading } from "./loading-bar.ts";
import { type Timers, typeText } from "./typewriter.ts";

const storageKey = "darkMode";

function setDark(dark: boolean): void {
  document.documentElement.toggleAttribute("data-dark", dark);
}

function toggleDark(): void {
  const dark = !document.documentElement.hasAttribute("data-dark");
  setDark(dark);
  localStorage.setItem(storageKey, String(dark));
}

export function initChrome(): void {
  setDark(localStorage.getItem(storageKey) === "true");
  document.querySelector("[data-theme-toggle]")?.addEventListener("click", toggleDark);
  document.querySelector("[data-theme-switch]")?.addEventListener("click", toggleDark);
  const menu = document.querySelector<HTMLElement>("[data-menu]");
  const toggle = document.querySelector<HTMLElement>("[data-menu-toggle]");
  toggle?.addEventListener("click", () => {
    menu?.toggleAttribute("data-open", true);
    toggle.setAttribute("aria-expanded", "true");
  });
  for (const link of document.querySelectorAll("[data-close-menu]")) {
    link.addEventListener("click", () => {
      menu?.removeAttribute("data-open");
      toggle?.setAttribute("aria-expanded", "false");
    });
  }
  const name = document.querySelector<HTMLElement>("[data-name]");
  const timers: Timers = { ids: [] };
  if (name) {
    setTimeout(() => typeText(name, "Pulkit", 100, timers), 2000);
  }
  startLoading();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.getElementById("root")?.toggleAttribute("data-ready", true);
    });
  });
}
