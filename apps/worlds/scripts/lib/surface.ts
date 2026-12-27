export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

export interface Frame {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  delta: number;
  now: number;
}

export function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function ramp(value: number, from: number, to: number): number {
  return clamp((value - from) / (to - from));
}

export function approach(value: number, goal: number, share: number): number {
  const next = value + (goal - value) * share;
  return Math.abs(goal - next) < 0.004 ? goal : next;
}

export function animate(canvas: HTMLCanvasElement, draw: (frame: Frame) => boolean): () => void {
  const context = canvas.getContext("2d");
  let visible = false;
  let running = false;
  let previous = 0;

  const tick = (now: number) => {
    if (!(visible && context)) {
      running = false;
      return;
    }
    const ratio = Math.min(2, devicePixelRatio || 1);
    const { clientWidth: width, clientHeight: height } = canvas;
    if (
      canvas.width !== Math.round(width * ratio) ||
      canvas.height !== Math.round(height * ratio)
    ) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    const delta = Math.min(50, Math.max(0, now - previous));
    previous = now;
    running = draw({ context, width, height, delta, now });
    if (running) {
      requestAnimationFrame(tick);
    }
  };
  const wake = () => {
    if (visible && !running) {
      running = true;
      previous = performance.now();
      requestAnimationFrame(tick);
    }
  };
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    wake();
  }).observe(canvas);
  addEventListener("resize", wake);
  document.addEventListener("theme", wake);
  document.addEventListener("arrive", wake);
  return wake;
}
