import { openFinder } from "./lib/finder.ts";

document.addEventListener("keydown", (event) => {
  const typing = (event.target as Element).closest?.("input, textarea, [contenteditable]");
  const slash = event.key === "/" && !typing && !document.querySelector(".filters");
  if (slash || (event.key === "k" && (event.metaKey || event.ctrlKey))) {
    event.preventDefault();
    openFinder();
  }
});

document.addEventListener("click", async (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>("button");
  if (button && "find" in button.dataset) {
    openFinder();
  } else if (button?.dataset.copy) {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = "Copied";
    setTimeout(() => {
      button.textContent = "Copy";
    }, 1600);
  }
});
