import { bezier, tween } from "./motion.ts";
import { countTo } from "./text.ts";
import { morph } from "./morph.ts";

type Value = number | string;
type Frames = Record<string, Value[]>;

const curve = "cubic-bezier(0.65, 0, 0.35, 1)";
const standard = { duration: 800 };

const sparks = [
  [0, 1.4, 0, -27],
  [0.01, 1.1, -6, -21],
  [0.02, 1.1, 6, -21],
  [0.03, 1, -10, -14],
  [0.04, 1, 10, -14],
  [0.05, 1.2, -8, -7],
  [0.06, 1.2, 8, -7],
  [0.07, 1.3, -5, 0],
  [0.08, 1.3, 5, 0],
  [0.09, 1.2, -3, 8],
  [0.1, 1.2, 3, 8],
  [0.11, 1.1, -1, 15],
  [0.12, 1.1, 1, 15],
  [0.13, 1, -12, -2],
  [0.14, 1, 12, -2],
  [0.15, 0.9, -14, 6],
  [0.16, 0.9, 14, 6],
  [0.17, 0.9, -16, 12],
  [0.18, 0.9, 16, 12],
  [0.19, 1, -9, 18],
  [0.2, 1, 9, 18],
  [0.21, 1, -5, 23],
  [0.22, 1, 5, 23],
  [0.23, 1.1, 0, 26],
];

const morphPath = [
  "M12 2 L14 2 L14 10 L22 10 L22 12 L14 12 L14 22 L12 22 L12 12 L4 12 L4 10 L12 10 Z",
  "M12 4 L20 12 L12 20 L4 12 Z",
  "M12 4 A8 8 0 0 1 20 12 A8 8 0 0 1 12 20 A8 8 0 0 1 4 12 A8 8 0 0 1 12 4",
  "M5 12 L10 17 L19 6 L19 6 L5 12 Z",
  "M12 2 L14 2 L14 10 L22 10 L22 12 L14 12 L14 22 L12 22 L12 12 L4 12 L4 10 L12 10 Z",
];

function unit(key: string, value: Value): string {
  if (typeof value === "string") {
    return value;
  }
  return key === "rotate" ? `${value}deg` : `${value}px`;
}

const accelerated = new Set(["opacity", "filter", "clipPath"]);

function play(
  element: Element | null | undefined,
  frames: Frames,
  options: { duration: number; delay?: number; easing?: string; iterations?: number },
): void {
  if (!element) {
    return;
  }
  const timing = {
    delay: options.delay ?? 0,
    duration: options.duration,
    iterations: options.iterations ?? 1,
  };
  const native = Object.entries(frames).filter(([key]) => accelerated.has(key));
  if (native.length > 0) {
    element.animate(Object.fromEntries(native.map(([key, list]) => [key, list.map(String)])), {
      ...timing,
      easing: options.easing ?? curve,
    });
  }
  const scripted = Object.entries(frames).filter(([key]) => !accelerated.has(key));
  if (scripted.length === 0) {
    return;
  }
  const count = Math.max(...scripted.map(([, list]) => list.length));
  const keyframes: Keyframe[] = [];
  for (let i = 0; i < count; i += 1) {
    const frame: Keyframe = {};
    const transform: string[] = [];
    for (const [key, list] of scripted) {
      const value = list[i] ?? list.at(-1) ?? 0;
      if (key === "x") {
        transform.push(`translateX(${unit(key, value)})`);
      } else if (key === "y") {
        transform.push(`translateY(${unit(key, value)})`);
      } else if (key === "scale") {
        transform.push(`scale(${value})`);
      } else if (key === "rotate") {
        transform.push(`rotate(${unit(key, value)})`);
      } else if (key === "pathLength") {
        frame.strokeDashoffset = String(1 - Number(value));
      } else {
        frame[key] = String(value);
      }
    }
    if (transform.length > 0) {
      frame.transform = transform.join(" ");
    }
    if (i < count - 1) {
      frame.easing = options.easing ?? curve;
    }
    keyframes.push(frame);
  }
  if ("pathLength" in frames && element instanceof SVGPathElement) {
    element.setAttribute("pathLength", "1");
    element.style.strokeDasharray = "1 1";
  }
  element.animate(keyframes, timing);
}

function all(root: Element, selector: string): Element[] {
  return [...root.querySelectorAll(selector)];
}

function scrambleText(target: HTMLElement): void {
  const text = "Build something";
  const chars = "!@#$%^&*()_+-=[]{}|;:,.<>?";
  const cursor = document.createElement("span");
  cursor.className = "animate-pulse";
  cursor.setAttribute("aria-hidden", "true");
  cursor.textContent = "|";
  let index = 0;
  const label = document.createTextNode(text);
  target.replaceChildren(label, cursor);
  const timer = setInterval(() => {
    if (index >= text.length) {
      cursor.remove();
      clearInterval(timer);
      return;
    }
    label.data = [...text]
      .map((char, j) =>
        j <= index ? char : (chars[Math.floor(Math.random() * chars.length)] ?? "?"),
      )
      .join("");
    index += 1;
  }, 60);
}

async function morphSequence(path: SVGPathElement | null): Promise<void> {
  if (!path) {
    return;
  }
  const ease = bezier(0.4, 0, 0.2, 1);
  for (let i = 0; i < morphPath.length - 1; i += 1) {
    const interpolate = morph(morphPath[i] ?? "", morphPath[i + 1] ?? "");
    await new Promise<void>((done) => {
      tween(350, ease, (value) => path.setAttribute("d", interpolate(value)), done);
    });
  }
}

const runners: Record<string, (root: HTMLElement) => void> = {
  "animated-underline": (root) =>
    play(
      root.querySelector(".bg-foreground.rounded-full"),
      { left: ["0.375rem", "8.25rem", "0.375rem"], width: ["2.75rem", "3rem", "2.75rem"] },
      standard,
    ),
  "aurora-background": (root) =>
    play(
      root,
      {
        filter: [
          "hue-rotate(0deg) brightness(1)",
          "hue-rotate(40deg) brightness(1.15)",
          "hue-rotate(0deg) brightness(1)",
        ],
      },
      standard,
    ),
  "cursor-spotlight": (root) =>
    play(
      root.querySelector(".rounded-full"),
      { opacity: [0, 0.5, 0], scale: [0.6, 1.1, 0.6] },
      standard,
    ),
  "fluid-cursor-trail": (root) => {
    for (const [r, dot] of all(root, ".size-2").entries()) {
      const o = 0.9 - 0.25 * r;
      play(
        dot,
        { opacity: [o, 0, o], scale: [1, 0.5, 1], x: [72, 0, 72], y: [10, 0, 10] },
        { delay: 80 * r, duration: 800 },
      );
    }
  },
  "gravity-scroll-cards": (root) => {
    for (const [i, card] of all(root, ".h-12.w-12").entries()) {
      play(card, { rotate: [0, -3, 0], y: [0, -4, 0] }, { delay: 60 * i, duration: 800 });
    }
  },
  "handwriting-svg": (root) =>
    play(root.querySelector("path"), { pathLength: [1, 0, 1] }, { duration: 1600 }),
  "horizontal-scroll-gallery": (root) =>
    play(root.querySelector(".flex.gap-2"), { x: [0, -48, 0] }, standard),
  "infinite-circular-scroll": (root) =>
    play(root.querySelector(".flex-col.gap-1"), { y: [0, -24, 0] }, standard),
  "line-draw-svg": (root) => play(root.querySelector("path"), { pathLength: [1, 0, 1] }, standard),
  "lonely-tab-title": (root) => {
    const [first, second] = all(root, "span.absolute");
    play(first, { opacity: [1, 0, 0, 0, 0, 1] }, { duration: 2400 });
    play(second, { opacity: [0, 0, 1, 1, 0, 0] }, { duration: 2400 });
  },
  "lqip-image": (root) =>
    play(
      root.querySelector(".inset-0"),
      { filter: ["blur(20px)", "blur(0px)", "blur(20px)"] },
      standard,
    ),
  "magnetic-cursor-dock": (root) => {
    const scales = [1.15, 1.25, 1.25, 1.25, 1.15];
    const delays = [0, 30, 60, 90, 60];
    for (const [i, item] of all(root, ".size-8").entries()) {
      play(item, { scale: [1, scales[i] ?? 1, 1] }, { delay: delays[i] ?? 0, duration: 800 });
    }
  },
  "network-image": (root) =>
    play(root.querySelector(".bg-linear-to-r"), { x: ["-100%", "100%", "-100%"] }, standard),
  "not-found-page": (root) => play(root.firstElementChild, { y: [0, -5, 0] }, standard),
  "number-counter": (root) => {
    const span = root.querySelector<HTMLElement>(".tabular-nums");
    if (span) {
      countTo(span, 9876, 1200, "");
    }
  },
  "parallax-image": (root) =>
    play(root.querySelector(".inset-x-0"), { y: [-12, 12, -12] }, standard),
  "party-popper": (root) =>
    play(root.querySelector(".bg-primary"), { scale: [1, 1.08, 1] }, standard),
  "resizable-panels": (root) =>
    play(root.querySelector(".shrink-0"), { width: ["33%", "55%", "33%"] }, standard),
  "scroll-linked-video-scrubber": (root) =>
    play(root.querySelector(".size-8"), { opacity: [0.4, 0.8, 0.4], scale: [1, 1.3, 1] }, standard),
  "scroll-progress": (root) =>
    play(root.querySelector(".bg-primary"), { width: ["10%", "90%", "10%"] }, standard),
  "slide-in-text": (root) => {
    for (const [i, line] of all(root, "p").entries()) {
      play(
        line,
        { opacity: [1, 0, 1], x: i === 0 ? [0, -16, 0] : [0, -4, 0] },
        { delay: 100 * i, duration: 800 },
      );
    }
  },
  "stagger-reveal-grid": (root) => {
    for (const [i, cell] of all(root, ".aspect-square").entries()) {
      play(cell, { opacity: [1, 0, 1], scale: [1, 0.85, 1] }, { delay: 50 * i, duration: 800 });
    }
  },
  "svg-morph-button": (root) => {
    morphSequence(root.querySelector("path"));
  },
  "svg-particle": (root) => {
    play(
      root.querySelector(".-inset-4"),
      { opacity: [0.35, 0.6, 0.35], scale: [0.95, 1.08, 0.95], x: [0, 4, 0], y: [0, -3, 0] },
      { duration: 1200 },
    );
    for (const [i, dot] of all(root, "span").entries()) {
      const [delay = 0, , x = 0, y = 0] = sparks[i] ?? [];
      const a = 5.5 * Math.sin(1.73 * i);
      const s = 5.5 * Math.cos(1.37 * i);
      play(
        dot,
        { opacity: [0.9, 0.38, 0.9], scale: [1, 0.68, 1], x: [x, x + a, x], y: [y, y + s, y] },
        { delay: delay * 1000, duration: 800 },
      );
    }
  },
  "swap-button": (root) => {
    for (const span of all(root, "button > span")) {
      const shown = span.classList.contains("opacity-100");
      span.classList.toggle("opacity-100", !shown);
      span.classList.toggle("opacity-0", shown);
    }
  },
  tabs: (root) =>
    play(
      root.querySelector(".absolute.inset-y-1"),
      { x: ["0%", "100%", "200%", "0%"] },
      { duration: 2400 },
    ),
  "text-scramble": (root) => {
    scrambleText(root.querySelector<HTMLElement>("span") ?? root);
  },
  "theme-toggle": (root) => play(root.querySelector(".h-9.w-9"), { scale: [1, 1.08, 1] }, standard),
  "tilt-card-glare": (root) =>
    play(root, { backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"] }, standard),
  typewriter: (root) => {
    const [text, cursor] = all(root, "span");
    play(text, { maxWidth: ["10ch", "0px", "10ch"] }, standard);
    play(
      cursor,
      { opacity: [1, 0, 1] },
      { duration: 400, easing: "cubic-bezier(0.42, 0, 0.58, 1)", iterations: 3 },
    );
  },
};

export function initPreviews(): void {
  for (const item of document.querySelectorAll<HTMLElement>("li[data-slug]")) {
    const slug = item.dataset.slug ?? "";
    const card = item.querySelector<HTMLElement>("a > .group");
    const host = item.querySelector<HTMLElement>("[data-preview-host]");
    const run = runners[slug];
    if (!(card && host && run)) {
      continue;
    }
    card.addEventListener("mouseenter", () => {
      if (globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      const root = host.querySelector<HTMLElement>(":scope > :not(template)");
      if (root) {
        run(root);
      }
    });
  }
}
