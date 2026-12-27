import {
  createShader,
  cubicBezier,
  type Palette,
  playSweep,
  type ShaderController,
  travelFrame,
  travelVector,
} from "glimm";

type Travel = ReturnType<NonNullable<ShaderController["getTravel"]>>;

const silver: Palette = {
  a: [0.88, 0.88, 0.87],
  b: [0.1, 0.1, 0.11],
  c: [0.9, 0.9, 0.9],
  d: [0.05, 0.05, 0.06],
};
const points = Array.from({ length: 25 }, (_, index) => index / 24);
const root = document.documentElement;
let finish: (() => void) | undefined;

function ahead(travel: Travel, progress: number): string {
  const direction = travelVector(travel.direction, travel.origin, innerWidth, innerHeight);
  const { dir, perp, axisMin, L, crossMin, A } = travelFrame(direction, innerWidth, innerHeight);
  const edge = travel.start + (travel.end - travel.start) * progress - 0.05;
  const place = (along: number, across: number) => {
    const [x, y] = [axisMin + along * L, crossMin + across * A];
    return `${dir[0] * x + perp[0] * y}px ${dir[1] * x + perp[1] * y}px`;
  };
  const front = points.map((across) => place(edge - travel.curve * (across * 2 - 1) ** 2, across));
  return `polygon(${[...front, place(edge + 3, 1), place(edge + 3, 0)].join(", ")})`;
}

function handOver(): void {
  document.addEventListener(
    "click",
    ({ target, clientX, clientY }) => {
      if (target === root) {
        document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>("a, button")?.click();
      }
    },
    { once: true },
  );
}

export function sweep(button: Element, change: () => void): void {
  finish?.();
  const canvas = document.createElement("canvas");
  canvas.className = "sweep";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const box = button.getBoundingClientRect();
  const shader = createShader({
    canvas,
    palette: silver,
    direction: "origin",
    origin: [(box.x + box.width / 2) / innerWidth, (box.y + box.height / 2) / innerHeight],
    curve: 0.12,
    bandTight: 24,
    brightness: 1.1,
    swellAmount: 0.2,
    feather: 0,
  });
  const travel = shader?.getTravel?.();
  if (!(shader && travel)) {
    canvas.remove();
    change();
    return;
  }
  root.dataset.change = "theme";
  const transition = document.startViewTransition(change);
  const listening = new AbortController();
  let stop: (() => void) | undefined;
  const end = () => {
    if (finish !== end) {
      return;
    }
    finish = undefined;
    listening.abort();
    stop?.();
    transition.skipTransition();
    shader.destroy();
    canvas.remove();
    delete root.dataset.change;
  };
  finish = end;
  addEventListener("pointerdown", handOver, { capture: true, signal: listening.signal });
  for (const kind of ["wheel", "scroll", "keydown", "pointerdown"]) {
    addEventListener(kind, end, { capture: true, passive: true, signal: listening.signal });
  }
  const play = async () => {
    await transition.ready;
    const reveal = root.animate(
      { clipPath: [ahead(travel, 0), ahead(travel, 1)] },
      { duration: 1000, fill: "both", pseudoElement: "::view-transition-old(root)" },
    );
    reveal.pause();
    let shown = 0;
    const played = playSweep(
      {
        ...shader,
        setAlpha: () => undefined,
        setProgress(progress) {
          shader.setAlpha(1.1 / (0.2 + 3.2 * progress * (1 - progress)));
          shader.setProgress(progress);
          reveal.currentTime = shown * 1000;
          shown = progress;
        },
      },
      {
        direction: "origin",
        sweepMs: 1100,
        outroMs: 0,
        easing: cubicBezier(0.33, 0.3, 0.55, 0.95),
      },
    );
    stop = played.cancel;
    await played.done;
  };
  transition.finished.catch(() => undefined);
  play().then(end, end);
}
