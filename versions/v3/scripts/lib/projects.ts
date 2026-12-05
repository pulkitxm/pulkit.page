const images = [
  "/assets/images/projects/rate-repo.webp",
  "/assets/images/projects/wanderlust.webp",
  "/assets/images/projects/blogkit.webp",
  "/assets/images/projects/whatsapp.webp",
];

function inside(element: Element, x: number, y: number): boolean {
  const box = element.getBoundingClientRect();
  return box.x < x && box.x + box.width > x && box.y < y && box.y + box.height > y;
}

export function setupProjects(): void {
  const display = document.querySelector<HTMLElement>("[data-display]");
  const preview = display?.querySelector<HTMLElement>("[data-preview]");
  const image = preview?.querySelector<HTMLImageElement>("[data-preview-image]");
  if (!(display && preview && image)) {
    return;
  }
  const cards = [...display.querySelectorAll<HTMLElement>("[data-project]")];
  let show = false;
  let maximize = false;
  let link: string | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastX = -1;
  let lastY = -1;

  const markLoaded = () => {
    if (preview.hasAttribute("data-loaded") || !show) {
      return;
    }
    if (image.complete) {
      timer = setTimeout(() => {
        preview.dataset.loaded = "";
      }, 500);
    }
  };

  const update = (x: number, y: number) => {
    lastX = x;
    lastY = y;
    clearTimeout(timer);
    const wasShown = show;
    show = inside(display, x, y);
    preview.toggleAttribute("data-show", show);
    if (show !== wasShown) {
      preview.removeAttribute("data-loaded");
    }
    for (const [index, card] of cards.entries()) {
      if (!inside(card, x, y)) {
        continue;
      }
      if (!maximize && preview.dataset.image !== String(index)) {
        preview.dataset.image = String(index);
        preview.removeAttribute("data-loaded");
        image.src = images[index] ?? image.src;
      }
      if (show) {
        link = card.dataset.link;
      }
    }
    if (show) {
      preview.style.top = `${y}px`;
      preview.style.left = `${x}px`;
      preview.style.transform = "translate(-50%, -50%)";
    }
    markLoaded();
  };

  image.addEventListener("load", () => {
    if (show && !preview.hasAttribute("data-loaded")) {
      setTimeout(() => {
        preview.dataset.loaded = "";
      }, 500);
    }
  });
  addEventListener("mousemove", (event) => {
    if (event instanceof MouseEvent) {
      update(event.clientX, event.clientY);
    }
  });
  image.addEventListener("click", () => {
    if (link) {
      location.href = link;
    }
  });
  image.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    maximize = !maximize;
    image.toggleAttribute("data-max", maximize);
    update(lastX, lastY);
  });
}
