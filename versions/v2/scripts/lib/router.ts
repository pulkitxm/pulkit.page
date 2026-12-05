import { startLoading } from "./loading-bar.ts";
import { enter, exit } from "./motion.ts";
import { initRoute } from "./routes.ts";

const pages = new Map<string, Promise<string>>();
const cleanups = new WeakMap<HTMLElement, () => void>();
let current: HTMLElement | null = null;

function normalize(path: string): string {
  return path.endsWith("/") ? path : `${path}/`;
}

function load(path: string): Promise<string> {
  const key = normalize(path);
  let page = pages.get(key);
  if (!page) {
    page = fetch(key).then((response) => response.text());
    pages.set(key, page);
    page.catch(() => pages.delete(key));
  }
  return page;
}

function mount(route: HTMLElement): void {
  cleanups.set(route, initRoute(route));
  const motion = route.querySelector<HTMLElement>("[data-motion]");
  if (motion) {
    enter(motion);
  }
}

function unmount(route: HTMLElement): void {
  const motion = route.querySelector<HTMLElement>("[data-motion]");
  const done = () => {
    cleanups.get(route)?.();
    route.remove();
  };
  if (motion) {
    exit(motion)
      .then(done)
      .catch(() => undefined);
  } else {
    done();
  }
}

async function navigate(path: string, push: boolean): Promise<void> {
  if (normalize(path) === normalize(location.pathname)) {
    return;
  }
  const content = document.getElementById("content");
  const root = document.getElementById("root");
  let html: string;
  try {
    html = await load(path);
  } catch {
    location.assign(path);
    return;
  }
  const parsed = new DOMParser().parseFromString(html, "text/html");
  const incoming = parsed.querySelector<HTMLElement>("[data-route]");
  const page = parsed.getElementById("root")?.dataset.page;
  if (!(content && root && incoming && page)) {
    location.assign(path);
    return;
  }
  const route = document.importNode(incoming, true);
  if (push) {
    history.pushState(null, "", path);
  }
  document.title = parsed.title;
  root.dataset.page = page;
  const previous = current;
  content.append(route);
  current = route;
  mount(route);
  if (previous) {
    unmount(previous);
  }
}

function internalPath(link: HTMLAnchorElement): string | undefined {
  if (link.target || link.hasAttribute("download") || link.origin !== location.origin) {
    return undefined;
  }
  return link.pathname;
}

export function initRouter(): void {
  current = document.querySelector<HTMLElement>("[data-route]");
  if (current) {
    mount(current);
  }
  document.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest("a");
    if (!link || event.defaultPrevented || event.button !== 0) {
      return;
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    if (link.hasAttribute("data-load")) {
      startLoading();
    }
    const path = internalPath(link);
    if (path === undefined) {
      return;
    }
    event.preventDefault();
    navigate(path, true).catch(() => location.assign(path));
  });
  addEventListener("popstate", () => {
    navigate(location.pathname, false).catch(() => location.reload());
  });
  addEventListener("load", () => {
    for (const path of ["/", "/about/", "/projects/", "/resume/", "/contact/"]) {
      load(path).catch(() => undefined);
    }
  });
}
