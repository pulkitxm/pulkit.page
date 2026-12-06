const steps = [
  [10, 20, 30],
  [40, 50, 60],
  [70, 80, 90],
];
const loaderSpeed = 500;
const transitionTime = 300;
const waitingTime = 1000;

let progress = 0;

function elements(): { bar: HTMLElement; glow: HTMLElement } | undefined {
  const bar = document.querySelector<HTMLElement>("[data-bar]");
  const glow = document.querySelector<HTMLElement>("[data-bar-glow]");
  return bar && glow ? { bar, glow } : undefined;
}

function finish(): void {
  progress = 0;
  draw(0);
}

function draw(value: number): void {
  const parts = elements();
  if (!parts) {
    return;
  }
  const { bar, glow } = parts;
  if (value >= 100) {
    bar.style.width = "100%";
    glow.style.left = `${value - 10}%`;
    setTimeout(() => {
      bar.style.opacity = "0";
      bar.style.transition = `all ${transitionTime}ms ease-out`;
      setTimeout(finish, transitionTime);
    }, waitingTime);
    return;
  }
  const transition = value > 0 ? `all ${loaderSpeed}ms ease` : "";
  bar.style.transition = transition;
  bar.style.width = `${value}%`;
  bar.style.opacity = "1";
  glow.style.transition = transition;
  glow.style.left = `${value - 5.5}%`;
}

function set(value: number): void {
  if (value === progress) {
    return;
  }
  progress = value;
  if (value) {
    draw(value);
  }
}

function pick(row: readonly number[] | undefined): number {
  return row?.[Math.floor(Math.random() * 3)] ?? 0;
}

export function startLoading(): void {
  set(5);
  steps.forEach((row, index) => {
    setTimeout(() => set(pick(row)), 250 * (index + 1));
  });
  setTimeout(() => set(100), 1000);
}
