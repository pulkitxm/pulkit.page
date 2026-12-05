import { morph } from "./morph.ts";
import { power2InOut, type Tween, tween } from "./motion.ts";

const svgNs = "http://www.w3.org/2000/svg";

export function resizable(root: HTMLElement): void {
  for (const handle of root.querySelectorAll<HTMLElement>(
    ".cursor-col-resize, .cursor-row-resize",
  )) {
    const horizontal = handle.classList.contains("cursor-col-resize");
    const container = handle.parentElement;
    const before = handle.previousElementSibling;
    const after = handle.nextElementSibling;
    if (!(container && before instanceof HTMLElement && after instanceof HTMLElement)) {
      continue;
    }
    let drag: { start: number; a: number; b: number } | null = null;
    handle.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      document.body.style.touchAction = "none";
      drag = {
        a: Number.parseFloat(getComputedStyle(before).flexGrow),
        b: Number.parseFloat(getComputedStyle(after).flexGrow),
        start: horizontal ? event.clientX : event.clientY,
      };
    });
    handle.addEventListener("pointermove", (event) => {
      if (!drag) {
        return;
      }
      const rect = container.getBoundingClientRect();
      const grow = [...container.children]
        .filter(
          (child) => child !== handle && !child.matches(".cursor-col-resize, .cursor-row-resize"),
        )
        .reduce((sum, child) => sum + Number.parseFloat(getComputedStyle(child).flexGrow), 0);
      const delta =
        (((horizontal ? event.clientX : event.clientY) - drag.start) /
          (horizontal ? rect.width : rect.height)) *
        grow;
      const clamp = (value: number) => Math.max(10, Math.min(90, value));
      let a = clamp(drag.a + delta);
      let b = clamp(drag.b - delta);
      const total = drag.a + drag.b;
      if (Math.abs(a + b - total) > 0.01) {
        const scale = total / (a + b);
        a *= scale;
        b *= scale;
      }
      before.style.flex = `${a} 1 0`;
      after.style.flex = `${b} 1 0`;
    });
    const end = () => {
      drag = null;
      document.body.style.touchAction = "";
    };
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }
}

const shapes = {
  check: "M5 12 L10 17 L19 6 L19 6 L5 12 Z",
  circle: "M12 4 A8 8 0 0 1 20 12 A8 8 0 0 1 12 20 A8 8 0 0 1 4 12 A8 8 0 0 1 12 4",
  plus: "M12 2 L14 2 L14 10 L22 10 L22 12 L14 12 L14 22 L12 22 L12 12 L4 12 L4 10 L12 10 Z",
  x: "M12 4 L20 12 L12 20 L4 12 Z",
};

export function svgMorphButton(root: HTMLElement): void {
  const button = root.querySelector<HTMLElement>("button");
  const svg = button?.querySelector("svg");
  const path = svg?.querySelector("path");
  if (!(button && svg && path)) {
    return;
  }
  type State = "idle" | "hover" | "loading" | "success";
  const shapeOf = (target: State) =>
    ({ hover: shapes.x, idle: shapes.plus, loading: shapes.circle, success: shapes.check })[target];
  let state: State = "idle";
  let active: Tween | null = null;
  const go = (next: State) => {
    if (next === state) {
      return;
    }
    const interpolate = morph(shapeOf(state), shapeOf(next));
    state = next;
    svg.classList.toggle("animate-spin", next === "loading");
    active?.stop();
    active = tween(350, power2InOut, (value) => path.setAttribute("d", interpolate(value)));
  };
  button.addEventListener("mouseenter", () => {
    if (state !== "loading" && state !== "success") {
      go("hover");
    }
  });
  button.addEventListener("mouseleave", () => {
    if (state !== "loading" && state !== "success") {
      go("idle");
    }
  });
  button.addEventListener("click", () => {
    if (state === "loading" || state === "success") {
      return;
    }
    go("loading");
    setTimeout(() => go("success"), 1500);
    setTimeout(() => go("idle"), 2500);
  });
}

export function lqip(root: HTMLElement): void {
  for (const frame of root.querySelectorAll<HTMLElement>("[role=img][aria-busy]")) {
    const [placeholder, image] = [...frame.querySelectorAll("img")];
    if (!(placeholder && image) || image.complete) {
      continue;
    }
    const set = (loaded: boolean) => {
      frame.setAttribute("aria-busy", String(!loaded));
      placeholder.classList.toggle("opacity-0", loaded);
      placeholder.classList.toggle("opacity-100", !loaded);
      image.classList.toggle("opacity-100", loaded);
      image.classList.toggle("opacity-0", !loaded);
    };
    set(false);
    image.addEventListener("load", () => set(true), { once: true });
  }
}

const offlinePath =
  "M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3";

function offlineBlock(): HTMLElement {
  const block = document.createElement("div");
  block.className =
    "flex items-center justify-center bg-muted text-muted-foreground h-[200px] min-h-[120px] w-full";
  const inner = document.createElement("div");
  inner.className = "flex flex-col items-center gap-2 text-center";
  const svg = document.createElementNS(svgNs, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "size-8 opacity-50");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("viewBox", "0 0 24 24");
  const path = document.createElementNS(svgNs, "path");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("stroke-width", "2");
  path.setAttribute("d", offlinePath);
  svg.append(path);
  const label = document.createElement("span");
  label.className = "font-medium text-sm";
  label.textContent = "Offline";
  inner.append(svg, label);
  block.append(inner);
  return block;
}

export function networkImage(root: HTMLElement): void {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>(".flex-wrap > button")];
  const image = root.querySelector<HTMLImageElement>(".relative.overflow-hidden > img");
  const badge = root.querySelector<HTMLElement>(".absolute.top-2.right-2");
  const [selected, idle] = [buttons[0]?.className ?? "", buttons[1]?.className ?? ""];
  if (!(image && badge)) {
    return;
  }
  const full = image.getAttribute("src") ?? "";
  const sources: Record<string, string> = {
    "2g": "/assets/images/network-image-low.webp",
    "3g": "/assets/images/network-image-medium.webp",
    "4g": full,
  };
  const offline = offlineBlock();
  const badgeBase = badge.className;
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const mode = (button.textContent ?? "").trim().toLowerCase();
      for (const item of buttons) {
        item.className = item === button ? selected : idle;
      }
      const isOffline = mode === "offline";
      if (isOffline) {
        image.replaceWith(offline);
      } else {
        offline.replaceWith(image);
        image.src = sources[mode] ?? full;
        image.loading = mode === "auto" || mode === "4g" ? "eager" : "lazy";
      }
      const label = mode === "auto" ? "4G" : mode.toUpperCase();
      badge.textContent = isOffline ? "Offline" : label;
      badge.className = isOffline
        ? `${badgeBase} bg-destructive/80 text-destructive-foreground`
        : badgeBase;
    });
  }
}
