const revealEase = "cubic-bezier(0.22, 1, 0.36, 1)";

function reducedMotion(): boolean {
  return globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function delayOf(element: HTMLElement): number {
  const value = getComputedStyle(element).getPropertyValue("--reveal-delay").trim();
  if (!value) {
    return 0;
  }
  const amount = Number.parseFloat(value);
  return value.endsWith("ms") ? amount : amount * 1000;
}

function reveal(element: HTMLElement, time: number): void {
  const reduce = reducedMotion();
  const from: Keyframe = reduce ? { opacity: 0 } : { opacity: 0, translate: "0 28px" };
  element.classList.remove("opacity-0", "translate-y-[28px]");
  const animation = element.animate([from, { opacity: 1, translate: "0 0" }], {
    delay: delayOf(element),
    duration: reduce ? 500 : 650,
    easing: revealEase,
    fill: "both",
  });
  animation.startTime = Math.min(time, document.timeline.currentTime as number);
}

export function initReveals(): void {
  const items = document.querySelectorAll<HTMLElement>("[data-reveal]");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          observer.unobserve(entry.target);
          reveal(entry.target, entry.time);
        }
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  for (const item of items) {
    observer.observe(item);
  }
}

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - 2 ** (-10 * t);
}

export function countUp(element: HTMLElement, duration = 1500): void {
  const target = Number(element.dataset.counter ?? "0");
  const prefix = element.dataset.counterPrefix ?? "";
  const suffix = element.dataset.counterSuffix ?? "";
  if (reducedMotion()) {
    element.textContent = `${prefix}${target}${suffix}`;
    return;
  }
  const start = performance.now();
  const tick = (now: number) => {
    const progress = Math.min((now - start) / duration, 1);
    element.textContent = `${prefix}${Math.round(target * easeOutExpo(progress))}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };
  requestAnimationFrame(tick);
}

export function initCounters(root: ParentNode = document): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          observer.unobserve(entry.target);
          countUp(entry.target, Number(entry.target.dataset.counterDuration ?? "1500"));
        }
      }
    },
    { threshold: 0.3 },
  );
  for (const item of root.querySelectorAll<HTMLElement>("[data-counter]")) {
    if (item.dataset.counterTrigger === "mount") {
      countUp(item, Number(item.dataset.counterDuration ?? "1500"));
    } else {
      observer.observe(item);
    }
  }
}

export function initParallax(): void {
  if (reducedMotion()) {
    return;
  }
  const items = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
  const update = () => {
    const height = globalThis.innerHeight;
    for (const item of items) {
      const frame = item.parentElement ?? item;
      const rect = frame.getBoundingClientRect();
      const distance = Number(item.dataset.parallax ?? "40");
      const progress = Math.min(Math.max((height - rect.top) / (height + rect.height), 0), 1);
      item.style.translate = `0 ${distance - 2 * distance * progress}px`;
    }
  };
  for (const item of items) {
    item.classList.remove(
      ...Array.from(item.classList).filter((name) => name.startsWith("translate-y-")),
    );
  }
  update();
  globalThis.addEventListener("scroll", update, { passive: true });
  globalThis.addEventListener("resize", update);
}
