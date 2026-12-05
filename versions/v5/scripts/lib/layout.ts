export function initLayoutToggle(): void {
  const root = document.documentElement;
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-layout-toggle]")) {
    button.addEventListener("click", () => {
      const next = root.classList.contains("layout-fixed") ? "full" : "fixed";
      root.classList.remove("layout-fixed", "layout-full");
      root.classList.add(`layout-${next}`);
      try {
        localStorage.setItem("layout", next);
      } catch {
        return;
      }
    });
  }
  globalThis.addEventListener("storage", (event) => {
    if (event.key !== "layout") {
      return;
    }
    root.classList.remove("layout-fixed", "layout-full");
    root.classList.add(event.newValue === "fixed" ? "layout-fixed" : "layout-full");
  });
}
