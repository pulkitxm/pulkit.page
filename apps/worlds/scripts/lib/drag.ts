export function onDrag(
  element: HTMLElement,
  handlers: { move: (distance: number, elapsed: number) => void; release: () => void },
): void {
  let last = 0;
  let stamp = 0;
  let travelled = 0;
  let active = false;
  element.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
      return;
    }
    active = true;
    last = event.clientX;
    stamp = event.timeStamp;
    travelled = 0;
  });
  document.addEventListener("pointermove", (event) => {
    if (!active) {
      return;
    }
    const distance = event.clientX - last;
    travelled += Math.abs(distance);
    handlers.move(distance, Math.max(1, event.timeStamp - stamp));
    last = event.clientX;
    stamp = event.timeStamp;
    element.classList.toggle("dragging", travelled > 6);
  });
  const finish = () => {
    if (active) {
      active = false;
      handlers.release();
      setTimeout(() => element.classList.remove("dragging"));
    }
  };
  document.addEventListener("pointerup", finish);
  document.addEventListener("pointercancel", finish);
  element.addEventListener(
    "click",
    (event) => {
      if (travelled > 6) {
        event.preventDefault();
        event.stopPropagation();
        travelled = 0;
      }
    },
    true,
  );
  element.addEventListener("dragstart", (event) => event.preventDefault());
}
