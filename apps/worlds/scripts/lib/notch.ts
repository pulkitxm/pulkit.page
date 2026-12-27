const live = document.querySelector<HTMLElement>(".notch-live");
const parts = live && {
  swatch: live.querySelector("i"),
  title: live.querySelector("strong"),
  note: live.querySelector("span"),
};

export function say(title: string, note = "", color = ""): void {
  if (!(live && parts)) {
    return;
  }
  parts.title?.replaceChildren(title);
  parts.note?.replaceChildren(note);
  if (parts.swatch) {
    parts.swatch.style.background = color;
    parts.swatch.hidden = color === "";
  }
  live.dataset.open = "";
}

export function hush(): void {
  delete live?.dataset.open;
}
