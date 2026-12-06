function select(list: HTMLElement, tab: HTMLElement, focus: boolean): void {
  const tabs = Array.from(list.querySelectorAll<HTMLElement>("[role=tab]"));
  const index = tabs.indexOf(tab);
  for (const item of tabs) {
    const active = item === tab;
    item.setAttribute("aria-selected", String(active));
    item.tabIndex = active ? 0 : -1;
    item.classList.toggle("text-foreground", active);
    item.classList.toggle("text-muted-foreground", !active);
    const panel = document.getElementById(item.getAttribute("aria-controls") ?? "");
    if (panel) {
      panel.classList.toggle("hidden", !active);
      panel.classList.toggle("block", active);
    }
  }
  const indicator = list.querySelector<HTMLElement>("[data-tab-indicator]");
  if (indicator) {
    indicator.style.transform = `translateX(${index * 100}%)`;
  }
  if (focus) {
    tab.focus();
  }
  list.dispatchEvent(new CustomEvent("tab-change", { detail: tab.dataset.tab ?? "" }));
}

export function selectTab(list: HTMLElement, name: string): void {
  const tab = list.querySelector<HTMLElement>(`[role=tab][data-tab="${name}"]`);
  if (tab) {
    select(list, tab, false);
  }
}

export function initTabs(): void {
  for (const list of document.querySelectorAll<HTMLElement>("[data-tabs]")) {
    const tabs = Array.from(list.querySelectorAll<HTMLElement>("[role=tab]"));
    for (const tab of tabs) {
      tab.addEventListener("click", () => select(list, tab, false));
      tab.addEventListener("keydown", (event) => {
        const index = tabs.indexOf(tab);
        let next = -1;
        if (event.key === "ArrowRight") {
          next = (index + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
          next = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
          next = 0;
        } else if (event.key === "End") {
          next = tabs.length - 1;
        }
        const target = tabs[next];
        if (target) {
          event.preventDefault();
          select(list, target, true);
        }
      });
    }
  }
}
