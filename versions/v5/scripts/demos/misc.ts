import { onThemeChange, resolvedTheme, toggleTheme } from "../lib/theme.ts";
import { power1In, power2Out, tween } from "./motion.ts";

const svgNs = "http://www.w3.org/2000/svg";

export function animatedUnderline(root: HTMLElement): void {
  const list = root.querySelector<HTMLElement>("ul");
  const bar = root.querySelector<HTMLElement>(".relative.mt-3 > div");
  const items = [...(list?.querySelectorAll<HTMLElement>("li[data-link-index]") ?? [])];
  if (!(list && bar)) {
    return;
  }
  let active = 0;
  let hovered = -1;
  const render = () => {
    const target = hovered === -1 ? active : hovered;
    for (const [index, item] of items.entries()) {
      const link = item.firstElementChild;
      link?.classList.toggle("text-foreground", index === target);
      link?.classList.toggle("text-muted-foreground", index !== target);
      link?.classList.toggle("hover:text-foreground", index !== target);
      if (index === active) {
        link?.setAttribute("aria-current", "page");
      } else {
        link?.removeAttribute("aria-current");
      }
    }
    const item = items[target];
    if (!item) {
      bar.style.opacity = "0";
      return;
    }
    const box = list.getBoundingClientRect();
    const rect = item.getBoundingClientRect();
    bar.style.opacity = "1";
    bar.style.transform = `translateX(${rect.left - box.left}px)`;
    bar.style.width = `${rect.width}px`;
  };
  for (const [index, item] of items.entries()) {
    const link = item.firstElementChild;
    link?.addEventListener("click", () => {
      active = index;
      render();
    });
    link?.addEventListener("mouseenter", () => {
      hovered = index;
      render();
    });
    link?.addEventListener("mouseleave", () => {
      hovered = -1;
      render();
    });
  }
  render();
}

export function drawPaths(root: HTMLElement, delay: number, duration: number): void {
  for (const path of root.querySelectorAll<SVGPathElement>("svg path")) {
    path.setAttribute("pathLength", "1");
    path.style.strokeDasharray = "1 1";
    path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      delay,
      duration,
      easing: "cubic-bezier(0.42, 0, 0.58, 1)",
      fill: "both",
    });
  }
}

export function notFound(root: HTMLElement): void {
  const page = root.querySelector<HTMLElement>(".min-h-64");
  const icon = page?.firstElementChild;
  if (!(page && icon instanceof HTMLElement)) {
    return;
  }
  page.animate(
    [
      { opacity: 0, translate: "0 20px" },
      { opacity: 1, translate: "0 0" },
    ],
    { duration: 500, easing: "cubic-bezier(0.42, 0, 0.58, 1)", fill: "both" },
  );
  const ease = "cubic-bezier(0.42, 0, 0.58, 1)";
  icon.style.transform = "none";
  icon.animate(
    [
      { easing: ease, transform: "rotate(0deg)" },
      { easing: ease, transform: "rotate(5deg)" },
      { easing: ease, transform: "rotate(-5deg)" },
      { transform: "rotate(0deg)" },
    ],
    { duration: 2000, iterations: Number.POSITIVE_INFINITY },
  );
}

const colors = [
  "#ff6b6b",
  "#4ecdc4",
  "#45b7d1",
  "#96ceb4",
  "#feca57",
  "#ff9ff3",
  "#54a0ff",
  "#5f27cd",
  "#00d2d3",
  "#ff9f43",
  "#10ac84",
  "#ee5a24",
];

function random(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

let layer: HTMLDivElement | null = null;

function particleLayer(): HTMLDivElement {
  if (!layer) {
    layer = document.createElement("div");
    layer.className = "pointer-events-none fixed inset-0 z-[99999]";
    layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
  }
  return layer;
}

interface Burst {
  angle: number;
  speed: number;
  rise: number;
  fall: number;
  fallDuration: number;
  fadeAt: number;
  fadeDuration: number;
  spin: number;
  spin2: number;
  ease2: (t: number) => number;
}

function launch(piece: HTMLDivElement, burst: Burst): void {
  const vx = Math.cos((burst.angle * Math.PI) / 180) * burst.speed;
  const vy = Math.sin((burst.angle * Math.PI) / 180) * burst.speed;
  const fallStart = burst.rise - (burst.rise === 1 ? 0.1 : 0.2);
  const total = Math.max(fallStart + burst.fallDuration, burst.fadeAt + burst.fadeDuration);
  const travel = burst.rise === 1 ? 1 : (burst.rise / 0.6) * 0.8;
  tween(
    total * 1000,
    (t) => t,
    (value) => {
      const time = value * total;
      const up = power2Out(Math.min(time / burst.rise, 1));
      const down =
        time < fallStart ? 0 : burst.ease2(Math.min((time - fallStart) / burst.fallDuration, 1));
      const fade =
        time < burst.fadeAt
          ? 0
          : power2Out(Math.min((time - burst.fadeAt) / burst.fadeDuration, 1));
      const x = vx * travel * up;
      const y = vy * travel * up + burst.fall * down;
      piece.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${burst.spin * up + burst.spin2 * down}deg)`;
      piece.style.opacity = String(1 - fade);
    },
    () => piece.remove(),
  );
}

export function partyPopper(root: HTMLElement): void {
  const button = root.querySelector<HTMLElement>("button");
  if (!button) {
    return;
  }
  const up = root.textContent?.includes("Fire Up") ?? false;
  const [center, spread, streamCenter, streamSpread] = up ? [270, 60, 270, 40] : [0, 180, 315, 25];
  button.addEventListener("click", () => {
    if (globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const make = (width: number, height: number, radius: string) => {
      const piece = document.createElement("div");
      Object.assign(piece.style, {
        background: colors[Math.floor(Math.random() * colors.length)] ?? "#000",
        borderRadius: radius,
        height: `${height}px`,
        left: `${x}px`,
        pointerEvents: "none",
        position: "absolute",
        top: `${y}px`,
        transform: "translate(-50%, -50%)",
        width: `${width}px`,
      });
      particleLayer().append(piece);
      return piece;
    };
    for (let i = 0; i < 12; i += 1) {
      const size = random(8, 12);
      const piece = make(size, size, i % 3 === 0 ? "0" : "50%");
      const rise = random(1.5, 2.5) * 0.6;
      launch(piece, {
        angle: center + random(-spread, spread),
        ease2: power1In,
        fadeAt: rise + 0.2,
        fadeDuration: 0.8,
        fall: random(100, 200),
        fallDuration: 1,
        rise,
        speed: random(200, 400),
        spin: random(-360, 360),
        spin2: random(-180, 180),
      });
    }
    for (let i = 0; i < 4; i += 1) {
      const piece = make(random(25, 35), random(4, 6), "2px");
      launch(piece, {
        angle: streamCenter + random(-streamSpread, streamSpread),
        ease2: (t) => t ** 3,
        fadeAt: 1.3,
        fadeDuration: 1,
        fall: 250,
        fallDuration: 1.2,
        rise: 1,
        speed: random(450, 550),
        spin: random(-360, 360),
        spin2: random(-180, 180),
      });
    }
  });
}

export function themeToggle(root: HTMLElement): void {
  const icons = [...root.querySelectorAll<HTMLButtonElement>("button[aria-label$=mode]")];
  const tablist = root.querySelector<HTMLElement>("[role=tablist]");
  tablist?.removeAttribute("data-tabs");
  const tabs = [...(tablist?.querySelectorAll<HTMLButtonElement>("[role=tab]") ?? [])];
  const sun = tabs[0]?.querySelector("svg");
  const moon = tabs[1]?.querySelector("svg");
  const on = tabs.find((tab) => tab.getAttribute("aria-selected") === "true")?.className ?? "";
  const off = tabs.find((tab) => tab.getAttribute("aria-selected") !== "true")?.className ?? "";
  const render = (theme: "light" | "dark") => {
    for (const button of icons) {
      button.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
      );
      const icon = (theme === "dark" ? moon : sun)?.cloneNode(true);
      const current = button.querySelector("svg");
      if (icon instanceof SVGElement && current) {
        icon.setAttribute("class", current.getAttribute("class") ?? "");
        current.replaceWith(icon);
      }
      const label = [...button.childNodes].find(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
      );
      if (label) {
        label.textContent = theme === "dark" ? "Light" : "Dark";
      }
    }
    for (const tab of tabs) {
      const selected = tab.getAttribute("aria-label")?.includes(theme) ?? false;
      tab.setAttribute("aria-selected", String(selected));
      tab.className = selected ? on : off;
    }
  };
  for (const button of icons) {
    button.addEventListener("click", () => {
      toggleTheme(undefined, false);
    });
  }
  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      toggleTheme(tab.getAttribute("aria-label")?.includes("light") ? "light" : "dark", false);
    });
  }
  onThemeChange(render);
  render(resolvedTheme());
}

export function checkIcon(className: string): SVGSVGElement {
  const svg = document.createElementNS(svgNs, "svg");
  for (const [key, value] of Object.entries({
    "aria-hidden": "true",
    class: className,
    fill: "none",
    height: "24",
    stroke: "currentColor",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "stroke-width": "2",
    viewBox: "0 0 24 24",
    width: "24",
  })) {
    svg.setAttribute(key, value);
  }
  const path = document.createElementNS(svgNs, "path");
  path.setAttribute("d", "M20 6 9 17l-5-5");
  svg.append(path);
  return svg;
}

export function swapButton(root: HTMLElement): void {
  const button = root.querySelector<HTMLElement>("button");
  const [first, second] = [...(button?.querySelectorAll<HTMLElement>(":scope > span") ?? [])];
  if (!(button && first && second)) {
    return;
  }
  const icons = [first, second].map((span) => span.querySelector("svg"));
  const checks = icons.map((icon) =>
    icon ? checkIcon(icon.getAttribute("class") ?? "size-4") : null,
  );
  let timer: ReturnType<typeof setTimeout> | undefined;
  const set = (swapped: boolean) => {
    first.classList.toggle("opacity-0", swapped);
    first.classList.toggle("opacity-100", !swapped);
    second.classList.toggle("opacity-100", swapped);
    second.classList.toggle("opacity-0", !swapped);
    if (!root.textContent?.includes("Subscribe") && !root.textContent?.includes("Copy")) {
      return;
    }
    for (const [index, icon] of icons.entries()) {
      const check = checks[index];
      if (icon && check) {
        (swapped ? icon : check).replaceWith(swapped ? check : icon);
      }
    }
  };
  button.addEventListener("click", () => {
    clearTimeout(timer);
    set(true);
    timer = setTimeout(() => set(false), 1500);
  });
}
