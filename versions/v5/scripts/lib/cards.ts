const ease = "cubic-bezier(0.4, 0, 0.2, 1)";
const collapsedY = [15, 20, 15, 9, 4, 9];
const expandedY = [20, 15, 20, 4, 9, 4];

function bezier(t: number): number {
  const cx = 0.4 * 3;
  const bx = 3 * (0.2 - 0.4) - cx;
  const ax = 1 - cx - bx;
  const cy = 0;
  const by = 3 - cy;
  const ay = 1 - cy - by;
  let x = t;
  for (let i = 0; i < 8; i += 1) {
    const value = ((ax * x + bx) * x + cx) * x - t;
    const slope = (3 * ax * x + 2 * bx) * x + cx;
    if (Math.abs(value) < 1e-6 || slope === 0) {
      break;
    }
    x -= value / slope;
  }
  return ((ay * x + by) * x + cy) * x;
}

function morph(svg: SVGSVGElement, expand: boolean): void {
  const paths = svg.querySelectorAll("path");
  const from = expand ? collapsedY : expandedY;
  const to = expand ? expandedY : collapsedY;
  const start = performance.now();
  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / 300);
    const k = bezier(t);
    const y = from.map((value, index) => value + ((to[index] ?? value) - value) * k);
    paths[0]?.setAttribute("d", `M7 ${y[0]}L12 ${y[1]}L17 ${y[2]}`);
    paths[1]?.setAttribute("d", `M7 ${y[3]}L12 ${y[4]}L17 ${y[5]}`);
    if (t < 1) {
      requestAnimationFrame(frame);
    }
  };
  requestAnimationFrame(frame);
}

function animateHeight(panel: HTMLElement, open: boolean): void {
  const start = panel.getBoundingClientRect().height;
  const opacity = getComputedStyle(panel).opacity;
  panel.classList.remove("h-0", "opacity-0");
  panel.style.height = "auto";
  const end = open ? panel.scrollHeight : 0;
  for (const running of panel.getAnimations()) {
    running.cancel();
  }
  const animation = panel.animate(
    [
      { height: `${start}px`, opacity },
      { height: `${end}px`, opacity: open ? 1 : 0 },
    ],
    { duration: 250, easing: ease, fill: "forwards" },
  );
  animation.finished
    .then(() => {
      animation.commitStyles();
      animation.cancel();
      panel.style.height = open ? "auto" : "0px";
    })
    .catch(() => undefined);
}

export function initExpandCards(): void {
  for (const button of document.querySelectorAll<HTMLElement>("[data-expand]")) {
    const card = button.parentElement?.parentElement;
    const panel = card?.querySelector<HTMLElement>("[data-collapse]");
    const svg = button.querySelector("svg");
    if (!(panel && svg)) {
      continue;
    }
    const toggle = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
      const open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Collapse description" : "Expand description");
      morph(svg, open);
      animateHeight(panel, open);
    };
    button.addEventListener("click", toggle);
    button.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        toggle(event);
      }
    });
  }
}

export function initPronounce(): void {
  const button = document.querySelector<HTMLElement>("[data-pronounce]");
  const audio = document.querySelector<HTMLAudioElement>("[data-pronounce-audio]");
  if (!(button && audio)) {
    return;
  }
  button.addEventListener("click", () => {
    audio.currentTime = 0;
    audio.play().catch(() => undefined);
  });
}
