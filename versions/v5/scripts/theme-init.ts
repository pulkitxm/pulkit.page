const root = document.documentElement;
let stored: string | null = null;
try {
  stored = localStorage.getItem("theme");
} catch {
  stored = null;
}
const choice = stored === "light" || stored === "dark" || stored === "system" ? stored : "dark";
const systemDark = globalThis.matchMedia("(prefers-color-scheme: dark)").matches;
let resolved = choice;
if (choice === "system") {
  resolved = systemDark ? "dark" : "light";
}
root.classList.remove("light", "dark");
root.classList.add(resolved);
root.style.colorScheme = resolved;
let layout: string | null = null;
try {
  layout = localStorage.getItem("layout");
} catch {
  layout = null;
}
root.classList.add(layout === "fixed" ? "layout-fixed" : "layout-full");
