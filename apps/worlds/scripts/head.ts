import { sites } from "./lib/sites.ts";

const root = document.documentElement;
const themeKey = "portfolio-theme";
const flight = "flight";
const night = matchMedia("(prefers-color-scheme: dark)");
let arrivals = 0;

function remember(store: Storage, key: string, value: string): void {
  try {
    store.setItem(key, value);
  } catch {}
}

function recall(store: Storage, key: string): string | null {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
}

function takeTheme(): void {
  const address = new URL(location.href);
  const brought = address.searchParams.get("theme");
  if (brought === "light" || brought === "dark") {
    remember(localStorage, themeKey, brought);
    address.searchParams.delete("theme");
    history.replaceState(history.state, "", address);
  }
}

function applyTheme(): void {
  const chosen = recall(localStorage, themeKey);
  const theme = chosen === "light" || chosen === "dark" ? chosen : night.matches && "dark";
  root.dataset.theme = theme || "light";
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#0c0c0c" : "#e9e9e7");
  document.dispatchEvent(new Event("theme"));
}

function bringTheme({ target }: Event): void {
  const link = (target as Element).closest<HTMLAnchorElement>("a[href]");
  const chosen = recall(localStorage, themeKey);
  if (link && chosen && link.host !== location.host && sites.has(link.host)) {
    const address = new URL(link.href);
    address.searchParams.set("theme", chosen);
    link.href = address.href;
  }
}

function findPicture(
  leaving: boolean,
  ...addresses: (string | null | undefined)[]
): HTMLElement | undefined {
  for (const address of addresses) {
    const path = address && new URL(address, location.href).pathname;
    const found = [...document.querySelectorAll<HTMLElement>("[data-picture]")].find((element) => {
      const box = element.getBoundingClientRect();
      return (
        element.dataset.picture === path &&
        box.width > 0 &&
        box.bottom > 0 &&
        box.top < innerHeight &&
        (!leaving || element.checkVisibility({ opacityProperty: true }))
      );
    });
    if (found) {
      return found;
    }
  }
  return undefined;
}

function name(picture: HTMLElement): void {
  picture.style.viewTransitionName = "picture";
  picture.querySelector("img")?.classList.add("shown", "whole");
}

function shapeOf(picture: HTMLElement): string {
  if (picture.matches(".stage, .slot")) {
    return picture.matches(".stage") ? "banner" : "dots";
  }
  return picture.matches(".ghost, .wall *, .wall-photo") ? "crop" : "";
}

function findTitle(address: string | null | undefined): HTMLElement | undefined {
  const path = address && new URL(address, location.href).pathname;
  return [
    ...document.querySelectorAll<HTMLElement>(`a[href="${path}"] strong, [data-title="${path}"]`),
  ].find((element) => {
    const box = element.getBoundingClientRect();
    return (
      box.width > 0 &&
      box.bottom > 0 &&
      box.top < innerHeight &&
      !element.closest(".notch, .finder")
    );
  });
}

function findHeading(): HTMLElement | null {
  return document.querySelector<HTMLElement>("main h1:not(.sr-only)");
}

function release(picture: HTMLElement): void {
  picture.style.viewTransitionName = "";
  if (picture.classList.contains("ghost")) {
    picture.remove();
  }
}

takeTheme();
applyTheme();
root.classList.add("js");
addEventListener("click", bringTheme, { capture: true });
addEventListener("auxclick", bringTheme, { capture: true });
night.addEventListener("change", applyTheme);
document.addEventListener("turn", () => {
  remember(localStorage, themeKey, root.dataset.theme === "dark" ? "light" : "dark");
  applyTheme();
});

if (document.referrer.startsWith(`${location.origin}/`)) {
  const wait = document.createElement("link");
  wait.rel = "expect";
  wait.setAttribute("href", "#end");
  wait.setAttribute("blocking", "render");
  document.head.append(wait);
  if (root.dataset.script) {
    const script = document.createElement("script");
    script.type = "module";
    script.src = root.dataset.script;
    script.setAttribute("blocking", "render");
    document.head.append(script);
  }
}

function placeKey(): string {
  return `place-${globalThis.navigation?.currentEntry?.key}`;
}

const here = placeKey();
addEventListener("pagehide", () => remember(sessionStorage, here, String(scrollY)));
addEventListener("pageswap", (event) => {
  const next = event.activation?.entry?.url;
  if (!(event.viewTransition && next)) {
    remember(sessionStorage, flight, "");
    return;
  }
  const picture = findPicture(true, next, location.href);
  const link = findTitle(next);
  const title = link ?? findHeading();
  if (picture) {
    name(picture);
  }
  if (title && !picture) {
    title.style.viewTransitionName = "title";
  }
  remember(
    sessionStorage,
    flight,
    `${picture ? `picture ${shapeOf(picture)}` : ""} ${link ? "link" : "heading"}`,
  );
});

addEventListener("pagereveal", (event) => {
  arrivals += 1;
  const { from: before, navigationType } = globalThis.navigation?.activation ?? {};
  const from = before?.url;
  const place = navigationType === "traverse" && recall(sessionStorage, placeKey());
  if (place) {
    scrollTo({ top: Number(place), behavior: "instant" });
  }
  const flown = event.viewTransition ? (recall(sessionStorage, flight) ?? "") : "";
  remember(sessionStorage, flight, "");
  for (const old of document.querySelectorAll<HTMLElement>(
    "[data-picture], [data-title], main h1, a strong",
  )) {
    old.style.viewTransitionName = "";
  }
  const picture = flown.includes("picture") ? findPicture(false, location.href, from) : undefined;
  const heading = findHeading();
  const title = flown.includes("link") ? heading : (flown && findTitle(from)) || heading;
  if (picture) {
    name(picture);
    event.viewTransition?.finished.finally(() => release(picture));
  }
  if (flown && title && !picture) {
    title.style.viewTransitionName = "title";
    event.viewTransition?.finished.finally(() => {
      title.style.viewTransitionName = "";
    });
  }
  root.classList.toggle("flying", Boolean(flown));
  root.classList.toggle("carried", Boolean(picture));
  for (const shape of ["banner", "dots", "crop"]) {
    root.classList.toggle(`from-${shape}`, Boolean(picture) && flown.includes(shape));
    root.classList.toggle(`to-${shape}`, picture !== undefined && shapeOf(picture) === shape);
  }
  if (arrivals > 1) {
    root.classList.toggle("again", arrivals % 2 === 0);
    document.dispatchEvent(new Event("arrive"));
  }
  for (const ghost of document.querySelectorAll(".ghost")) {
    if (ghost !== picture) {
      ghost.remove();
    }
  }
});
