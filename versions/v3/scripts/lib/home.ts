export function setupHome(): void {
  for (const container of document.querySelectorAll<HTMLElement>("[data-blur]")) {
    const image = container.querySelector("img");
    if (!image) {
      continue;
    }
    const loaded = () => {
      setTimeout(() => {
        container.dataset.loaded = "";
      }, 2000);
    };
    if (image.complete) {
      loaded();
    } else {
      image.addEventListener("load", loaded, { once: true });
    }
  }
  for (const image of document.querySelectorAll("[data-no-menu]")) {
    image.addEventListener("contextmenu", (event) => event.preventDefault());
  }
}
