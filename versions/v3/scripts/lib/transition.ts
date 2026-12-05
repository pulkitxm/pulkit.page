const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
let leaving = false;

function normalize(path: string): string {
  const trimmed = path.replace(/\/index\.html$/, "/").replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

function internalTarget(event: MouseEvent): URL | undefined {
  if (event.defaultPrevented || event.button !== 0) {
    return undefined;
  }
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return undefined;
  }
  const target = event.target instanceof Element ? event.target.closest("a") : null;
  if (!target || target.target === "_blank" || target.hasAttribute("download")) {
    return undefined;
  }
  const url = new URL(target.href, location.href);
  if (url.origin !== location.origin || url.protocol === "mailto:") {
    return undefined;
  }
  return url;
}

function navigate(url: URL): void {
  if (normalize(url.pathname) === normalize(location.pathname) || leaving) {
    return;
  }
  leaving = true;
  const cover = document.querySelector<HTMLElement>("[data-slide-in]");
  if (!cover) {
    location.assign(url.href);
    return;
  }
  const animation = cover.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], {
    duration: 1000,
    easing,
    fill: "forwards",
  });
  const leave = () => {
    sessionStorage.setItem("slide", String(Date.now()));
    location.assign(url.href);
  };
  animation.finished.then(leave).catch(leave);
}

function syncSlideOut(): void {
  const elapsed = Date.now() - Number(sessionStorage.getItem("slide"));
  sessionStorage.removeItem("slide");
  if (elapsed < 0 || elapsed >= 1000) {
    return;
  }
  for (const animation of document.querySelector("[data-slide-out]")?.getAnimations() ?? []) {
    const delay = Number(animation.effect?.getTiming().delay ?? 0);
    animation.currentTime = elapsed + delay;
  }
}

export function setupTransitions(): void {
  syncSlideOut();
  document.addEventListener("click", (event) => {
    const url = internalTarget(event);
    if (!url) {
      return;
    }
    event.preventDefault();
    navigate(url);
  });
  addEventListener("pageshow", (event) => {
    if (!(event instanceof PageTransitionEvent && event.persisted)) {
      return;
    }
    leaving = false;
    for (const animation of document.querySelector("[data-slide-in]")?.getAnimations() ?? []) {
      animation.cancel();
    }
  });
}
