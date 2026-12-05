const step = 1000 / 60;
const duration = 25;
const friction = 0.68;

function setDot(dot: Element, active: boolean): void {
  dot.classList.toggle("w-2", !active);
  dot.classList.toggle("w-4", active);
  dot.classList.toggle("bg-white", active);
  dot.classList.toggle("bg-white/50", !active);
}

function initCarousel(outer: HTMLElement): void {
  const viewport = outer.querySelector<HTMLElement>("[data-carousel-viewport]");
  const container = viewport?.firstElementChild as HTMLElement | null;
  if (!(viewport && container)) {
    return;
  }
  const slides = Array.from(container.children) as HTMLElement[];
  const dots = Array.from(outer.querySelectorAll<HTMLElement>("[data-carousel-dot]"));
  const count = slides.length;
  let size = slides[0]?.getBoundingClientRect().width ?? 0;
  let location = 0;
  let previous = 0;
  let target = 0;
  let velocity = 0;
  let index = 0;
  let frame = 0;
  let last = 0;
  let lag = 0;

  const render = (value: number) => {
    container.style.transform = `translate3d(${value}px, 0px, 0px)`;
    const total = count * size;
    for (const [i, slide] of slides.entries()) {
      const shift = total ? Math.round((-value - i * size) / total) * total : 0;
      slide.style.transform = `translate3d(${shift}px, 0px, 0px)`;
    }
  };

  const normalize = () => {
    const total = count * size;
    if (!total) {
      return;
    }
    const wrapped = ((location % total) - total) % total;
    const offset = wrapped - location;
    location += offset;
    previous += offset;
    target += offset;
  };

  const tick = (time: number) => {
    lag += last ? Math.min(time - last, 200) : step;
    last = time;
    while (lag >= step) {
      previous = location;
      velocity += (target - location) / duration;
      velocity *= friction;
      location += velocity;
      lag -= step;
    }
    const settled = Math.abs(target - location) < 0.001;
    if (settled) {
      location = target;
      velocity = 0;
      normalize();
      render(location);
      frame = 0;
      last = 0;
      lag = 0;
      return;
    }
    render(previous + (location - previous) * (lag / step));
    frame = requestAnimationFrame(tick);
  };

  const go = (next: number) => {
    const delta = next - index;
    index = ((next % count) + count) % count;
    target -= delta * size;
    for (const [i, dot] of dots.entries()) {
      setDot(dot, i === index);
    }
    if (!frame) {
      frame = requestAnimationFrame(tick);
    }
  };

  outer.querySelector("[data-carousel-prev]")?.addEventListener("click", (event) => {
    event.stopPropagation();
    go(index - 1);
  });
  outer.querySelector("[data-carousel-next]")?.addEventListener("click", (event) => {
    event.stopPropagation();
    go(index + 1);
  });
  for (const [i, dot] of dots.entries()) {
    dot.addEventListener("click", () => {
      const forward = (i - index + count) % count;
      go(index + (forward <= count / 2 ? forward : forward - count));
    });
  }

  let dragStart: number | undefined;
  let dragOrigin = 0;
  let moved = false;
  viewport.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
      return;
    }
    dragStart = event.clientX;
    dragOrigin = location;
    moved = false;
  });
  document.addEventListener("pointermove", (event) => {
    if (dragStart === undefined) {
      return;
    }
    const dx = event.clientX - dragStart;
    if (Math.abs(dx) > 5) {
      moved = true;
      cancelAnimationFrame(frame);
      frame = 0;
      location = dragOrigin + dx;
      previous = location;
      target = location;
      render(location);
    }
  });
  document.addEventListener("pointerup", (event) => {
    if (dragStart === undefined) {
      return;
    }
    const dx = event.clientX - dragStart;
    dragStart = undefined;
    if (!moved) {
      return;
    }
    target = dragOrigin;
    if (Math.abs(dx) > size / 5) {
      go(index + (dx < 0 ? 1 : -1));
    } else {
      go(index);
    }
  });
  viewport.addEventListener(
    "click",
    (event) => {
      if (moved) {
        event.preventDefault();
        event.stopPropagation();
        moved = false;
      }
    },
    true,
  );
  globalThis.addEventListener("resize", () => {
    const next = slides[0]?.getBoundingClientRect().width ?? size;
    if (next && next !== size) {
      size = next;
      location = -index * size;
      previous = location;
      target = location;
      render(location);
    }
  });
  render(location);
}

export function initCarousels(): void {
  for (const outer of document.querySelectorAll<HTMLElement>("[data-carousel]")) {
    initCarousel(outer);
  }
}
