const easing = "cubic-bezier(0.16, 1, 0.3, 1)";

export function initAccordions(): void {
  for (const item of document.querySelectorAll<HTMLElement>("[data-accordion]")) {
    const trigger = item.querySelector<HTMLButtonElement>("[data-accordion-trigger]");
    const content = item.querySelector<HTMLElement>("[data-accordion-content]");
    const chevron = item.querySelector<HTMLElement>("[data-accordion-chevron]");
    if (!(trigger && content)) {
      continue;
    }
    let animation: Animation | undefined;
    let angle = 0;
    trigger.addEventListener("click", () => {
      const open = trigger.getAttribute("aria-expanded") !== "true";
      trigger.setAttribute("aria-expanded", String(open));
      item.dataset.state = open ? "open" : "closed";
      const from = angle;
      angle = open ? 90 : 0;
      chevron?.animate(
        [{ transform: `rotate(${from}deg)` }, { transform: `rotate(${angle}deg)` }],
        {
          duration: 200,
          easing,
          fill: "forwards",
        },
      );
      const start = content.classList.contains("hidden")
        ? 0
        : content.getBoundingClientRect().height;
      const startOpacity = content.classList.contains("hidden")
        ? "0"
        : getComputedStyle(content).opacity;
      animation?.cancel();
      content.classList.remove("hidden");
      const end = open ? content.scrollHeight : 0;
      animation = content.animate(
        [
          { height: `${start}px`, opacity: startOpacity },
          { height: `${end}px`, opacity: open ? 1 : 0 },
        ],
        { duration: 200, easing, fill: "forwards" },
      );
      const current = animation;
      current.finished
        .then(() => {
          content.classList.toggle("hidden", !open);
          current.cancel();
        })
        .catch(() => undefined);
    });
  }
}
