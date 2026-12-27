const live = document.querySelector<HTMLElement>(".notch-live");
const parts = live && {
  swatch: live.querySelector("i"),
  title: live.querySelector("strong"),
  note: live.querySelector("span"),
};
const last = { x: 0, y: 0, scrolled: 0 };
let quiet = true;
let closing: ReturnType<typeof setTimeout> | undefined;

function close(): void {
  clearTimeout(closing);
  delete live?.dataset.open;
}

export function isQuiet(): boolean {
  return quiet;
}

export function say(title: string, note = "", color = ""): void {
  if (!quiet) {
    announce(title, note, color);
  }
}

export function announce(title: string, note = "", color = ""): void {
  if (!(live && parts)) {
    return;
  }
  clearTimeout(closing);
  parts.title?.replaceChildren(title);
  parts.note?.replaceChildren(note);
  if (parts.swatch) {
    parts.swatch.style.background = color;
    parts.swatch.hidden = color === "";
  }
  live.dataset.open = "";
}

export function hush(): void {
  clearTimeout(closing);
  closing = setTimeout(close, 160);
}

addEventListener(
  "scroll",
  () => {
    last.scrolled = performance.now();
    quiet = true;
    close();
  },
  { passive: true },
);
addEventListener(
  "pointermove",
  ({ clientX, clientY }: PointerEvent) => {
    const moved = Math.hypot(clientX - last.x, clientY - last.y) > 3;
    [last.x, last.y] = [clientX, clientY];
    if (moved && performance.now() - last.scrolled > 200) {
      quiet = false;
    }
  },
  { passive: true, capture: true },
);
addEventListener(
  "pointerdown",
  () => {
    quiet = false;
  },
  { capture: true },
);
