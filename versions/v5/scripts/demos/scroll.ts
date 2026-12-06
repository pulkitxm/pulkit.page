import {
  backOut,
  mix,
  onScroll,
  power2In,
  power2InOut,
  scrubbed,
  type Tween,
  triggerProgress,
  tween,
} from "./motion.ts";

function scrollerOf(root: HTMLElement): HTMLElement {
  return root.querySelector<HTMLElement>(".overflow-y-auto, .overflow-y-scroll") ?? root;
}

function progressThrough(wrapper: HTMLElement, scroller: HTMLElement): number {
  const viewTop = scroller.getBoundingClientRect().top;
  const range = wrapper.getBoundingClientRect().height - scroller.clientHeight;
  if (range <= 0) {
    return -1;
  }
  return Math.max(0, Math.min(1, (viewTop - wrapper.getBoundingClientRect().top) / range));
}

export function gravityCards(root: HTMLElement): void {
  const section = root.querySelector<HTMLElement>(".relative.min-h-80");
  const cards = [...(section?.querySelectorAll<HTMLElement>("[data-card]") ?? [])];
  if (!section) {
    return;
  }
  const apply = scrubbed(1, (progress) => {
    for (const [index, card] of cards.entries()) {
      card.style.transform = `translate(-50%, 0%) translate3d(0px, ${index * 24 * progress}px, 0px) rotate(${-index * 3 * progress}deg)`;
    }
  });
  const update = () => apply(triggerProgress(section, null, "top 80%", "top 20%"));
  onScroll(null, update);
  update();
}

export function staggerGrid(root: HTMLElement): void {
  const grid = root.querySelector<HTMLElement>(".grid");
  const items = [...(grid?.querySelectorAll<HTMLElement>("[data-reveal]") ?? [])];
  if (!grid) {
    return;
  }
  const set = (item: HTMLElement, value: number) => {
    item.style.opacity = String(Math.min(Math.max(value, 0), 1));
    item.style.transform = `translate(0px, ${mix(40, 0, value)}px) scale(${mix(0.9, 1, value)})`;
  };
  for (const item of items) {
    set(item, 0);
  }
  let played = false;
  const ease = backOut(1.2);
  const check = () => {
    if (played || triggerProgress(grid, null, "top 85%", "top 85%") <= 0) {
      return;
    }
    played = true;
    for (const [index, item] of items.entries()) {
      tween(500, ease, (value) => set(item, value), undefined, index * 80);
    }
  };
  onScroll(null, check);
  check();
}

export function lineDraw(root: HTMLElement): void {
  const svg = root.querySelector("svg");
  const path = svg?.querySelector("path");
  if (!(svg && path)) {
    return;
  }
  const text = root.textContent ?? "";
  let mode = "scroll";
  if (text.includes("Hover")) {
    mode = "hover";
  } else if (text.includes("mount")) {
    mode = "mount";
  }
  const length = path.getTotalLength();
  path.style.strokeDasharray = `${length}`;
  let offset = length;
  path.style.strokeDashoffset = `${offset}`;
  let active: Tween | null = null;
  const to = (target: number, duration: number, ease: (t: number) => number) => {
    active?.stop();
    const from = offset;
    active = tween(duration, ease, (value) => {
      offset = mix(from, target, value);
      path.style.strokeDashoffset = `${offset}`;
    });
  };
  if (mode === "mount") {
    to(0, 1000, power2InOut);
    return;
  }
  if (mode === "hover") {
    svg.addEventListener("mouseenter", () => to(0, 1000, power2InOut));
    svg.addEventListener("mouseleave", () => to(length, 500, power2In));
    return;
  }
  let played = false;
  const check = () => {
    if (!played && triggerProgress(svg, null, "top 80%", "top 80%") > 0) {
      played = true;
      to(0, 1000, power2InOut);
    }
  };
  onScroll(null, check);
  check();
}

export function horizontalGallery(root: HTMLElement): void {
  const scroller = scrollerOf(root);
  const wrapper = scroller.firstElementChild;
  const track = wrapper?.querySelector<HTMLElement>(".will-change-transform");
  if (!(wrapper instanceof HTMLElement && track)) {
    return;
  }
  const update = () => {
    const progress = progressThrough(wrapper, scroller);
    const max = track.scrollWidth - scroller.clientWidth;
    if (progress >= 0 && max > 0) {
      track.style.transform = `translateX(-${progress * max}px)`;
    }
  };
  onScroll(scroller, update);
  new ResizeObserver(update).observe(track);
  update();
}

export function videoScrubber(root: HTMLElement): void {
  const scroller = scrollerOf(root);
  const wrapper = scroller.firstElementChild;
  const video = scroller.querySelector("video");
  if (!(wrapper instanceof HTMLElement && video)) {
    return;
  }
  const update = () => {
    const progress = progressThrough(wrapper, scroller);
    if (progress >= 0 && Number.isFinite(video.duration) && video.duration > 0) {
      video.currentTime = progress * video.duration;
    }
  };
  onScroll(scroller, update);
  video.addEventListener("loadedmetadata", update);
  update();
}

export function infiniteScroll(root: HTMLElement): void {
  const container = root.querySelector<HTMLElement>("[data-infinite-scroll]") ?? root;
  const rows = container.querySelectorAll(".flex.flex-col > div").length;
  const height = (rows / 3) * 56;
  container.scrollTop = height;
  container.addEventListener("scroll", () => {
    const top = container.scrollTop;
    if (top < height * 0.5) {
      container.scrollTop = top + height;
    } else if (top > height * 2.5) {
      container.scrollTop = top - height;
    }
  });
  container.addEventListener("wheel", (event) => event.stopPropagation(), { passive: false });
}

export function parallax(root: HTMLElement): void {
  const scroller = scrollerOf(root);
  const layers = [...scroller.querySelectorAll<HTMLElement>(".relative.overflow-hidden > div")];
  const update = () => {
    const top = scroller.getBoundingClientRect().top;
    for (const layer of layers) {
      const frame = layer.parentElement;
      if (!frame) {
        continue;
      }
      const intensity = -Number.parseFloat(getComputedStyle(layer).top) || 50;
      const rect = frame.getBoundingClientRect();
      const center = rect.top + rect.height / 2 - top;
      layer.style.transform = `translateY(${(center / scroller.clientHeight - 0.5) * 2 * intensity}px)`;
    }
  };
  onScroll(scroller, update);
  update();
}

export function scrollProgress(root: HTMLElement): void {
  const scroller = scrollerOf(root);
  const bar = scroller.querySelector<HTMLElement>(".sticky > div");
  if (!bar) {
    return;
  }
  const read = () => {
    const range = scroller.scrollHeight - scroller.clientHeight;
    return range > 0 ? scroller.scrollTop / range : 0;
  };
  let position = read();
  let velocity = 0;
  let target = position;
  let last = 0;
  let running = false;
  const render = () => {
    bar.style.transform = `scaleX(${position})`;
  };
  const step = (now: number) => {
    const dt = Math.min((now - (last || now)) / 1000, 0.064);
    last = now;
    const substeps = 8;
    for (let i = 0; i < substeps; i += 1) {
      const force = -300 * (position - target) - 40 * velocity;
      velocity += (force * dt) / substeps;
      position += (velocity * dt) / substeps;
    }
    render();
    if (Math.abs(position - target) < 0.0005 && Math.abs(velocity) < 0.001) {
      position = target;
      render();
      running = false;
      last = 0;
      return;
    }
    requestAnimationFrame(step);
  };
  scroller.addEventListener(
    "scroll",
    () => {
      target = read();
      if (!running) {
        running = true;
        requestAnimationFrame(step);
      }
    },
    { passive: true },
  );
  render();
  requestAnimationFrame(() => {
    bar.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: "forwards" });
  });
}
