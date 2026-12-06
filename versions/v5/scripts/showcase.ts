const holdMs = 2000;
const stepMs = 100;

for (const wrapper of document.querySelectorAll<HTMLElement>("[data-hold-button]")) {
  const holder = wrapper.parentElement;
  const fill = holder?.querySelector<HTMLElement>("[data-hold-fill]");
  if (!(holder && fill)) {
    continue;
  }
  let elapsed = 0;
  let timer: ReturnType<typeof setInterval> | null = null;
  const paint = () => {
    fill.style.clipPath = `inset(0 ${100 - (elapsed / holdMs) * 100}% 0 0)`;
  };
  const start = () => {
    if (timer) {
      return;
    }
    timer = setInterval(() => {
      if (elapsed >= holdMs) {
        if (timer) {
          clearInterval(timer);
        }
        return;
      }
      elapsed += stepMs;
      paint();
    }, stepMs);
  };
  const reset = () => {
    if (timer) {
      clearInterval(timer);
    }
    timer = null;
    elapsed = 0;
    paint();
  };
  for (const button of [wrapper, fill]) {
    button.addEventListener("mousedown", start);
    button.addEventListener("mouseup", reset);
  }
}
