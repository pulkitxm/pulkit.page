const root = document.documentElement;

export function isDark(): boolean {
  return root.dataset.theme === "dark";
}

export function persistTheme(): void {
  localStorage.setItem("isDark", JSON.stringify(isDark()));
}

function syncInputs(): void {
  for (const input of document.querySelectorAll<HTMLInputElement>("[data-theme-toggle] input")) {
    input.checked = isDark();
  }
}

function toggleTheme(): void {
  root.dataset.theme = isDark() ? "light" : "dark";
  persistTheme();
  syncInputs();
  root.dispatchEvent(new CustomEvent("themechange"));
}

export function setupTheme(): void {
  syncInputs();
  for (const wrapper of document.querySelectorAll<HTMLElement>("[data-theme-toggle]")) {
    wrapper.addEventListener("click", (event) => {
      if (event.target instanceof HTMLInputElement) {
        event.preventDefault();
        return;
      }
      toggleTheme();
    });
  }
}
