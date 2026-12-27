import type { Frame } from "./gl/island.ts";
import { openContext } from "./gl/program.ts";
import { clamp } from "./voxel/noise.ts";

export interface StageFrame extends Frame {
  delta: number;
  show: number;
}

interface Pointer {
  x: number;
  y: number;
  push: number;
  goal: number;
}

export interface Stage {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  pointer: Pointer;
}

export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createStage(
  canvas: HTMLCanvasElement,
  setup: (stage: Stage) => (frame: StageFrame) => void,
): void {
  const gl = openContext(canvas);
  if (!gl) {
    canvas.hidden = true;
    return;
  }
  const pointer: Pointer = { x: -9999, y: -9999, push: 0, goal: 0 };
  const render = setup({ gl, canvas, pointer });
  let visible = false;
  let running = false;
  let previous = 0;
  let time = 0;
  let show = 0;

  const resize = () => {
    const ratio = Math.min(2, devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    return ratio;
  };

  const tick = (now: number) => {
    if (!visible || gl.isContextLost()) {
      running = false;
      return;
    }
    const delta = Math.min(50, now - previous);
    previous = now;
    time += delta / 1000;
    const ratio = resize();
    const box = canvas.getBoundingClientRect();
    const target = clamp((innerHeight - box.top) / Math.min(box.height, innerHeight));
    show = still ? Math.round(target) : show + (target - show) * (1 - 0.992 ** delta);
    pointer.push += (pointer.goal - pointer.push) * (1 - 0.99 ** delta);
    pointer.goal *= 0.996 ** delta;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    render({
      width: canvas.clientWidth,
      height: canvas.clientHeight,
      ratio,
      time: still ? 3 : time,
      delta,
      show,
      cursor: [pointer.x, pointer.y, still ? 0 : pointer.push],
    });
    requestAnimationFrame(tick);
  };

  new IntersectionObserver(
    ([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible && !running) {
        running = true;
        previous = performance.now();
        requestAnimationFrame(tick);
      }
    },
    { rootMargin: "12% 0px" },
  ).observe(canvas);

  document.addEventListener(
    "pointermove",
    (event) => {
      if (!visible || event.pointerType === "touch") {
        return;
      }
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.goal = Math.min(1, pointer.goal + Math.hypot(event.movementX, event.movementY) / 90);
    },
    { passive: true },
  );
  canvas.addEventListener("webglcontextlost", () => {
    canvas.hidden = true;
  });
}
