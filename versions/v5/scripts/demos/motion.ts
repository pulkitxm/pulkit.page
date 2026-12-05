export type Ease = (t: number) => number;

export const linear: Ease = (t) => t;

export function bezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const sample = (a: number, b: number, t: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => {
    if (x <= 0 || x >= 1) {
      return x <= 0 ? 0 : 1;
    }
    let low = 0;
    let high = 1;
    let t = x;
    for (let i = 0; i < 30; i += 1) {
      const value = sample(x1, x2, t);
      if (Math.abs(value - x) < 1e-6) {
        break;
      }
      if (value < x) {
        low = t;
      } else {
        high = t;
      }
      t = (low + high) / 2;
    }
    return sample(y1, y2, t);
  };
}

export const easeInOut = bezier(0.42, 0, 0.58, 1);
export const easeOutCurve = bezier(0, 0, 0.58, 1);
export const easeInOutCubic = bezier(0.65, 0, 0.35, 1);
export const power1In: Ease = (t) => t * t;
export const power2In: Ease = (t) => t ** 3;
export const power2Out: Ease = (t) => 1 - (1 - t) ** 3;
export const power3Out: Ease = (t) => 1 - (1 - t) ** 4;
export const power2InOut: Ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function backOut(overshoot: number): Ease {
  return (t) => {
    const p = t - 1;
    return p * p * ((overshoot + 1) * p + overshoot) + 1;
  };
}

export const elasticOut: Ease = (t) => {
  if (t === 0 || t === 1) {
    return t;
  }
  const period = 0.3;
  const shift = period / 4;
  return 2 ** (-10 * t) * Math.sin(((t - shift) * (2 * Math.PI)) / period) + 1;
};

export function reducedMotion(): boolean {
  return globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface Tween {
  stop: () => void;
}

export function tween(
  duration: number,
  ease: Ease,
  update: (value: number) => void,
  done?: () => void,
  delay = 0,
): Tween {
  let frame = 0;
  let start = -1;
  let stopped = false;
  const tick = (now: number) => {
    if (stopped) {
      return;
    }
    if (start < 0) {
      start = now + delay;
    }
    const elapsed = now - start;
    if (elapsed < 0) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const progress = duration <= 0 ? 1 : Math.min(elapsed / duration, 1);
    update(ease(progress));
    if (progress < 1) {
      frame = requestAnimationFrame(tick);
    } else {
      done?.();
    }
  };
  frame = requestAnimationFrame(tick);
  return {
    stop: () => {
      stopped = true;
      cancelAnimationFrame(frame);
    },
  };
}

export function mix(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
}

export function keyframes(values: number[], progress: number, ease: Ease): number {
  const segments = values.length - 1;
  const scaled = Math.min(progress, 0.999999) * segments;
  const index = Math.floor(scaled);
  const local = ease(scaled - index);
  return mix(values[index] ?? 0, values[index + 1] ?? 0, local);
}

export function whenVisible(
  element: Element,
  threshold: number,
  callback: (visible: boolean) => void,
  rootMargin = "0px",
): IntersectionObserver {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        callback(entry.isIntersecting);
      }
    },
    { rootMargin, threshold },
  );
  observer.observe(element);
  return observer;
}

export function onScroll(scroller: HTMLElement | null, update: () => void): void {
  (scroller ?? globalThis).addEventListener("scroll", update, { passive: true });
  globalThis.addEventListener("resize", update);
}

function edge(rect: DOMRect | { top: number; height: number }, token: string): number {
  const match = token.match(/^(top|center|bottom|-?[\d.]+(?:px|%)?)([+-]=-?[\d.]+(?:px)?)?$/);
  const base = match?.[1] ?? "top";
  const offset = match?.[2] ? Number.parseFloat(match[2].replace("=", "")) : 0;
  let value = 0;
  if (base === "top") {
    value = 0;
  } else if (base === "center") {
    value = rect.height / 2;
  } else if (base === "bottom") {
    value = rect.height;
  } else if (base.endsWith("%")) {
    value = (Number.parseFloat(base) / 100) * rect.height;
  } else {
    value = Number.parseFloat(base);
  }
  return value + offset;
}

export function triggerProgress(
  trigger: Element,
  scroller: HTMLElement | null,
  start: string,
  end: string,
): number {
  const rect = trigger.getBoundingClientRect();
  const viewTop = scroller ? scroller.getBoundingClientRect().top : 0;
  const viewHeight = scroller ? scroller.clientHeight : globalThis.innerHeight;
  const view = { height: viewHeight, top: 0 };
  const [startEl = "top", startView = "bottom"] = start.split(" ");
  const [endEl = "bottom", endView = "top"] = end.split(" ");
  const top = rect.top - viewTop;
  const startDistance = top + edge(rect, startEl) - edge(view, startView);
  const endDistance = top + edge(rect, endEl) - edge(view, endView);
  const range = endDistance - startDistance;
  if (range === 0) {
    return startDistance <= 0 ? 1 : 0;
  }
  return Math.min(Math.max(-startDistance / range, 0), 1);
}

export function scrubbed(lag: number, apply: (progress: number) => void): (target: number) => void {
  let current = -1;
  let active: Tween | null = null;
  return (target) => {
    if (current < 0 || lag <= 0) {
      current = target;
      apply(target);
      return;
    }
    active?.stop();
    const from = current;
    active = tween(lag * 1000, power3Out, (value) => {
      current = mix(from, target, value);
      apply(current);
    });
  };
}
