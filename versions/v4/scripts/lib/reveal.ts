import { easeOut, onMount } from "./timing.ts";

function splitWords(container: HTMLElement): HTMLElement[] {
  const words = (container.textContent ?? "").trim().split(/\s+/);
  const spans = words.map((word) => {
    const span = document.createElement("span");
    span.className = "text-white opacity-0";
    span.textContent = `${word} `;
    return span;
  });
  container.replaceChildren(...spans);
  return spans;
}

export function startReveal(): void {
  const container = document.querySelector<HTMLElement>("[data-reveal]");
  if (!container) {
    return;
  }
  const spans = splitWords(container);
  onMount(() => {
    for (const [index, span] of spans.entries()) {
      const animation = span.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 2000,
        delay: index * 200,
        easing: easeOut,
        fill: "both",
      });
      animation.addEventListener("finish", () => {
        span.style.opacity = "1";
        animation.cancel();
      });
    }
  });
}
