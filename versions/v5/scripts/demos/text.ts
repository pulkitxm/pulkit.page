import { onScroll, power3Out, reducedMotion, triggerProgress, whenVisible } from "./motion.ts";

const scrambleChars = "!@#$%^&*()_+-=[]{}|;:,.<>?";
const phrases = ["Build fast.", "Ship faster.", "Sleep never."];

export function typewriter(root: HTMLElement): void {
  const host = root.querySelector<HTMLElement>("span");
  const cursor = host?.querySelector<HTMLElement>("span");
  if (!(host && cursor)) {
    return;
  }
  const text = document.createTextNode("");
  host.replaceChildren(text, cursor);
  cursor.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 500,
    easing: "cubic-bezier(0.42, 0, 0.58, 1)",
    iterations: Number.POSITIVE_INFINITY,
  });
  let phrase = 0;
  let deleting = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;
  const step = () => {
    const target = phrases[phrase] ?? "";
    const shown = text.data;
    if (deleting) {
      if (shown.length > 0) {
        timer = setTimeout(() => {
          text.data = shown.slice(0, -1);
          step();
        }, 50);
        return;
      }
      deleting = false;
      phrase = (phrase + 1) % phrases.length;
      step();
      return;
    }
    if (shown.length < target.length) {
      timer = setTimeout(
        () => {
          text.data = target.slice(0, shown.length + 1);
          step();
        },
        100 + Math.random() * 40,
      );
      return;
    }
    timer = setTimeout(() => {
      deleting = true;
      step();
    }, 2000);
  };
  whenVisible(host, 0.3, (visible) => {
    if (visible && !running) {
      running = true;
      step();
    } else if (!visible && running) {
      running = false;
      clearTimeout(timer);
    }
  });
}

function scrambleInto(
  target: HTMLElement,
  text: string,
  options: { chars?: string; speed?: number; onDone?: () => void },
): () => void {
  const chars = options.chars ?? scrambleChars;
  const label = document.createTextNode("");
  const cursor = document.createElement("span");
  cursor.className = "animate-pulse";
  cursor.setAttribute("aria-hidden", "true");
  cursor.textContent = "|";
  target.replaceChildren(label, cursor);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const random = () => chars[Math.floor(Math.random() * chars.length)] ?? "?";
  const resolve = (index: number) => {
    if (index >= text.length) {
      cursor.remove();
      options.onDone?.();
      return;
    }
    label.data = [...text].map((char, j) => (j <= index ? char : random())).join("");
    timer = setTimeout(() => resolve(index + 1), options.speed ?? 0);
  };
  timer = setTimeout(() => resolve(0), options.speed ?? 0);
  return () => clearTimeout(timer);
}

export function textScramble(root: HTMLElement): void {
  const target = root.querySelector<HTMLElement>("span");
  if (!target) {
    return;
  }
  const text = target.textContent ?? "";
  target.replaceChildren();
  let done = false;
  let cancel: (() => void) | null = null;
  const observer = whenVisible(target, 0.3, (visible) => {
    if (done) {
      return;
    }
    if (visible && !cancel) {
      cancel = scrambleInto(target, text, {
        onDone: () => {
          done = true;
          cancel = null;
          observer.disconnect();
        },
      });
    } else if (!visible && cancel) {
      cancel();
      cancel = null;
    }
  });
}

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - 2 ** (-10 * t);
}

export function countTo(
  element: HTMLElement,
  value: number,
  duration: number,
  suffix: string,
): void {
  if (reducedMotion()) {
    element.textContent = `${value}${suffix}`;
    return;
  }
  const start = performance.now();
  const tick = (now: number) => {
    const progress = Math.min(Math.max((now - start) / duration, 0), 1);
    element.textContent = `${Math.round(value * easeOutExpo(progress))}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };
  requestAnimationFrame(tick);
}

export function numberCounter(root: HTMLElement): void {
  for (const element of root.querySelectorAll<HTMLElement>("span.tabular-nums")) {
    const raw = element.textContent ?? "0";
    const value = Number.parseInt(raw, 10);
    const suffix = raw.replace(/^\d+/, "");
    element.textContent = `0${suffix}`;
    let started = false;
    const observer = whenVisible(element, 0.3, (visible) => {
      if (visible && !started) {
        started = true;
        observer.disconnect();
        countTo(element, value, 1500, suffix);
      }
    });
  }
}

export function slideInText(root: HTMLElement): void {
  const scroller = root.matches(".overflow-y-scroll")
    ? root
    : root.querySelector<HTMLElement>(".overflow-y-scroll");
  const lines = [...(scroller?.querySelectorAll<HTMLElement>("p.relative") ?? [])];
  const update = () => {
    for (const line of lines) {
      const progress = power3Out(
        triggerProgress(line, scroller ?? null, "top bottom", "bottom+=200px bottom"),
      );
      line.style.left = `${-200 + 200 * progress}px`;
      line.style.opacity = String(progress);
    }
  };
  onScroll(scroller ?? null, update);
  update();
}
