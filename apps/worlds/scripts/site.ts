import { toggleFinder } from "./lib/finder.ts";
import { hush, say } from "./lib/notch.ts";
import { startPictures } from "./lib/pictures.ts";

async function copy(button: HTMLButtonElement, text: string): Promise<void> {
  const label = button.textContent;
  await navigator.clipboard.writeText(text);
  button.textContent = "Copied";
  setTimeout(() => {
    button.textContent = label;
  }, 1600);
}

document.addEventListener("keydown", (event) => {
  const typing = (event.target as Element).closest?.("input, textarea, [contenteditable]");
  const slash = event.key === "/" && !typing && !document.querySelector("[data-seek]");
  if (slash || (event.key === "k" && (event.metaKey || event.ctrlKey))) {
    event.preventDefault();
    toggleFinder();
  }
});

document.addEventListener("click", (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>("button");
  if (!button || button.textContent === "Copied") {
    return;
  }
  const { copy: text } = button.dataset;
  if ("find" in button.dataset) {
    toggleFinder();
  } else if (text) {
    copy(button, text);
  }
});

for (const mark of document.querySelectorAll<HTMLElement | SVGElement>("[data-say]")) {
  mark.addEventListener("pointermove", () => {
    say(mark.dataset.say ?? "", mark.dataset.note, getComputedStyle(mark).backgroundColor);
  });
  mark.addEventListener("pointerleave", hush);
}
startPictures();
