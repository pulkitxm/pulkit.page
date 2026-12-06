export type ThemeChoice = "light" | "dark" | "system";
type Resolved = "light" | "dark";

interface ExtendedNavigator extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

const listeners: Array<(theme: Resolved) => void> = [];
let clickAudio: HTMLAudioElement | null = null;
let ctrlPressed = false;

function storedChoice(): ThemeChoice {
  try {
    const value = localStorage.getItem("theme");
    if (value === "light" || value === "dark" || value === "system") {
      return value;
    }
  } catch {
    return "dark";
  }
  return "dark";
}

function systemTheme(): Resolved {
  return globalThis.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function resolve(choice: ThemeChoice): Resolved {
  return choice === "system" ? systemTheme() : choice;
}

export function resolvedTheme(): Resolved {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

function apply(theme: Resolved): void {
  const style = document.createElement("style");
  style.appendChild(
    document.createTextNode(
      "*,*::before,*::after{-webkit-transition:none!important;transition:none!important}",
    ),
  );
  document.head.appendChild(style);
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
  globalThis.getComputedStyle(document.body);
  setTimeout(() => {
    style.remove();
  }, 1);
  for (const listener of listeners) {
    listener(theme);
  }
}

export function setTheme(choice: ThemeChoice): void {
  try {
    localStorage.setItem("theme", choice);
  } catch {
    apply(resolve(choice));
    return;
  }
  apply(resolve(choice));
}

export function onThemeChange(listener: (theme: Resolved) => void): void {
  listeners.push(listener);
}

function lowPower(): boolean {
  const nav = navigator as ExtendedNavigator;
  if (globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4) {
    return true;
  }
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) {
    return true;
  }
  if (nav.connection?.saveData) {
    return true;
  }
  const type = nav.connection?.effectiveType;
  return type === "slow-2g" || type === "2g";
}

function playClick(): void {
  clickAudio ??= new Audio("/assets/audio/click.mp3");
  clickAudio.currentTime = 0;
  clickAudio.play().catch(() => undefined);
}

function wait(ms: number): Promise<void> {
  return new Promise((done) => {
    setTimeout(done, ms);
  });
}

export async function toggleTheme(target?: Resolved, sound = true): Promise<void> {
  if (sound) {
    playClick();
  }
  const current = resolvedTheme();
  const next = target ?? (current === "dark" ? "light" : "dark");
  if (ctrlPressed || lowPower()) {
    setTheme(next);
    return;
  }
  const root = document.documentElement;
  if ("startViewTransition" in document && next !== current) {
    await wait(50);
    root.style.viewTransitionName = "theme-transition";
    try {
      await document.startViewTransition(() => setTheme(next)).finished;
    } catch {
      setTheme(next);
    }
    root.style.viewTransitionName = "";
    return;
  }
  await wait(50);
  setTheme(next);
}

function syncLabels(theme: Resolved): void {
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  for (const button of document.querySelectorAll<HTMLElement>("[data-theme-toggle]")) {
    button.setAttribute("aria-label", label);
  }
  for (const button of document.querySelectorAll<HTMLElement>("[data-theme-set]")) {
    button.setAttribute("aria-selected", String(button.dataset.themeSet === theme));
  }
}

export function initTheme(): void {
  document.addEventListener("keydown", (event) => {
    if (event.key === "Control" || event.key === "Meta") {
      ctrlPressed = true;
    }
  });
  document.addEventListener("keyup", (event) => {
    if (event.key === "Control" || event.key === "Meta") {
      ctrlPressed = false;
    }
  });
  for (const button of document.querySelectorAll<HTMLElement>("[data-theme-toggle]")) {
    button.addEventListener("click", () => {
      toggleTheme();
    });
  }
  for (const button of document.querySelectorAll<HTMLElement>("[data-theme-set]")) {
    button.addEventListener("click", () => {
      toggleTheme(button.dataset.themeSet === "light" ? "light" : "dark");
    });
  }
  globalThis.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (storedChoice() === "system") {
      apply(systemTheme());
    }
  });
  globalThis.addEventListener("storage", (event) => {
    if ((event as StorageEvent).key === "theme") {
      apply(resolve(storedChoice()));
    }
  });
  onThemeChange(syncLabels);
  syncLabels(resolvedTheme());
}
