export interface Timers {
  ids: ReturnType<typeof setTimeout>[];
}

export function later(timers: Timers, callback: () => void, delay: number): void {
  timers.ids.push(setTimeout(callback, delay));
}

export function typeText(element: HTMLElement, text: string, speed: number, timers: Timers): void {
  let index = 0;
  const step = () => {
    if (index < text.length) {
      index++;
      element.textContent = text.slice(0, index);
      later(timers, step, speed);
    }
  };
  step();
}

export function clearTimers(timers: Timers): void {
  for (const id of timers.ids) {
    clearTimeout(id);
  }
  timers.ids = [];
}
