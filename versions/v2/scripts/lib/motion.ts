const stiffness = 500;
const damping = 25;
const restSpeed = 10;
const restDelta = 0.5;
const frame = 1000 / 60;
const fadeEase = "cubic-bezier(0.25, 0.1, 0.35, 1)";
const fadeDuration = 300;
const restTransform = `translateX(${0}%) translateZ(${0}px)`;

function springFrames(from: number, to: number): { values: number[]; duration: number } {
  const delta = to - from;
  const ratio = damping / (2 * Math.sqrt(stiffness));
  const natural = Math.sqrt(stiffness);
  const angular = natural * Math.sqrt(1 - ratio * ratio);
  const position = (seconds: number) => {
    const envelope = Math.exp(-ratio * natural * seconds);
    return (
      to -
      envelope *
        (((ratio * natural * delta) / angular) * Math.sin(angular * seconds) +
          delta * Math.cos(angular * seconds))
    );
  };
  const values = [from];
  let elapsed = 0;
  for (;;) {
    elapsed += frame;
    const current = position(elapsed / 1000);
    const velocity = (current - position((elapsed - 5) / 1000)) * 200;
    if (Math.abs(velocity) <= restSpeed && Math.abs(to - current) <= restDelta) {
      values.push(to);
      break;
    }
    values.push(current);
  }
  return { values, duration: elapsed };
}

function slide(element: HTMLElement, from: number, to: number): Animation {
  const { values, duration } = springFrames(from, to);
  return element.animate(
    values.map((value) => ({ transform: `translateX(${value}%)` })),
    { duration, delay: frame / 2, easing: "linear", fill: "both" },
  );
}

function fade(element: HTMLElement, from: number, to: number): Animation {
  return element.animate([{ opacity: from }, { opacity: to }], {
    duration: fadeDuration,
    easing: fadeEase,
    fill: "forwards",
  });
}

export function enter(element: HTMLElement): void {
  const animations = [slide(element, -100, 0), fade(element, 0, 1)];
  Promise.all(animations.map((animation) => animation.finished))
    .then(() => {
      element.style.transform = restTransform;
      element.style.opacity = "1";
      for (const animation of animations) {
        animation.cancel();
      }
    })
    .catch(() => undefined);
}

export function exit(element: HTMLElement): Promise<void> {
  element.style.transform = restTransform;
  element.style.opacity = "1";
  const animations = [slide(element, 0, 100), fade(element, 1, 0)];
  return Promise.all(animations.map((animation) => animation.finished)).then(() => undefined);
}
