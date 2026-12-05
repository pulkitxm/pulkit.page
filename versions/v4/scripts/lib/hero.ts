import { clamp, easeOut, onMount } from "./timing.ts";

const cellSize = 40;

function buildGrid(grid: HTMLElement): void {
  let current = "";
  const render = () => {
    const rows = Math.floor(window.innerHeight / cellSize);
    const columns = Math.floor(window.innerWidth / cellSize);
    const key = `${rows}x${columns}`;
    if (key === current) {
      return;
    }
    current = key;
    grid.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    const cells = document.createDocumentFragment();
    for (let index = 0; index < rows * columns; index++) {
      const cell = document.createElement("div");
      cell.className = "h-full w-full border border-gray-700";
      cells.append(cell);
    }
    grid.replaceChildren(cells);
  };
  render();
  window.addEventListener("resize", render);
}

function splitWords(container: HTMLElement): void {
  const words = (container.dataset.typewriterWords ?? "").split("|");
  const accentFrom = Number(container.dataset.typewriterAccent ?? words.length);
  const fragment = document.createDocumentFragment();
  for (const [index, word] of words.entries()) {
    const group = document.createElement("div");
    group.className = "inline-block";
    for (const char of word) {
      const span = document.createElement("span");
      span.className = index >= accentFrom ? "text-blue-500" : "text-white";
      span.textContent = char;
      group.append(span);
    }
    group.append(" ");
    fragment.append(group);
  }
  container.replaceChildren(fragment);
}

function fitWidth(element: HTMLElement): number {
  const previous = element.style.width;
  element.style.width = "fit-content";
  const width = element.getBoundingClientRect().width;
  element.style.width = previous;
  return width;
}

function typewriter(element: HTMLElement): void {
  let frame = 0;
  const animate = (show: boolean) => {
    cancelAnimationFrame(frame);
    const from = element.getBoundingClientRect().width;
    const to = show ? fitWidth(element) : 0;
    const start = performance.now() + 1000;
    const step = () => {
      const progress = clamp((performance.now() - start) / 2000, 0, 1);
      element.style.width = `${from + (to - from) * progress}px`;
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      } else {
        element.style.width = show ? "fit-content" : "0%";
      }
    };
    frame = requestAnimationFrame(step);
  };
  const rect = element.getBoundingClientRect();
  let visible = rect.bottom >= 0 && rect.top <= window.innerHeight;
  if (visible) {
    animate(true);
  }
  new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting !== visible) {
        visible = entry.isIntersecting;
        animate(visible);
      }
    }
  }).observe(element);
}

function blinkCursor(cursor: HTMLElement): void {
  cursor.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 800,
    easing: easeOut,
    iterations: Number.POSITIVE_INFINITY,
    direction: "alternate",
    fill: "both",
  });
}

function copyButton(button: HTMLElement): void {
  const check = button.querySelector("[data-copied-check]");
  let timer: ReturnType<typeof setTimeout> | undefined;
  button.addEventListener("click", () => {
    navigator.clipboard
      .writeText(button.dataset.copy ?? "")
      .then(() => {
        check?.classList.remove("hidden");
        clearTimeout(timer);
        timer = setTimeout(() => check?.classList.add("hidden"), 2000);
      })
      .catch(() => undefined);
  });
}

export function startHero(): void {
  const grid = document.querySelector<HTMLElement>("[data-grid]");
  if (grid) {
    buildGrid(grid);
  }
  const words = document.querySelector<HTMLElement>("[data-typewriter-words]");
  if (words) {
    splitWords(words);
  }
  const copy = document.querySelector<HTMLElement>("[data-copy]");
  if (copy) {
    copyButton(copy);
  }
  onMount(() => {
    const element = document.querySelector<HTMLElement>("[data-typewriter]");
    if (element) {
      typewriter(element);
    }
    const cursor = document.querySelector<HTMLElement>("[data-cursor]");
    if (cursor) {
      blinkCursor(cursor);
    }
  });
}
