import { clamp, documentTop, onFrameScroll } from "./timing.ts";

function setState(item: HTMLElement, open: boolean): void {
  const button = item.querySelector<HTMLElement>("button[aria-controls]");
  const panel = document.getElementById(button?.getAttribute("aria-controls") ?? "");
  if (!(button && panel)) {
    return;
  }
  const state = open ? "open" : "closed";
  item.dataset.state = state;
  button.dataset.state = state;
  button.setAttribute("aria-expanded", String(open));
  if (open) {
    panel.hidden = false;
    panel.style.setProperty("--accordion-height", `${panel.scrollHeight}px`);
    panel.dataset.state = state;
    return;
  }
  if (panel.hidden) {
    return;
  }
  panel.style.setProperty("--accordion-height", `${panel.getBoundingClientRect().height}px`);
  panel.dataset.state = state;
  panel.addEventListener(
    "animationend",
    () => {
      if (panel.dataset.state === "closed") {
        panel.hidden = true;
      }
    },
    { once: true },
  );
}

function startAccordion(root: HTMLElement): void {
  const items = [...root.querySelectorAll<HTMLElement>(":scope > [data-state]")];
  for (const item of items) {
    item.querySelector("button")?.addEventListener("click", () => {
      const opening = item.dataset.state !== "open";
      for (const other of items) {
        if (other !== item && other.dataset.state === "open") {
          setState(other, false);
        }
      }
      setState(item, opening);
    });
  }
}

function powerOut(progress: number): number {
  return 1 - (1 - progress) * (1 - progress);
}

function startGallery(gallery: HTMLElement): void {
  const photos = [...gallery.querySelectorAll<HTMLElement>("[data-photo]")].slice(1);
  const total = photos.length - 1 + 0.15;
  onFrameScroll(() => {
    if (gallery.offsetParent === null) {
      return;
    }
    const start = documentTop(gallery);
    const distance = gallery.offsetHeight - window.innerHeight;
    const progress = distance > 0 ? clamp((window.scrollY - start) / distance, 0, 1) : 0;
    const time = progress * total;
    for (const [index, photo] of photos.entries()) {
      const local = clamp((time - index) / 0.15, 0, 1);
      photo.style.opacity = String(powerOut(local));
    }
  });
}

function startSlider(slider: HTMLElement): void {
  const rows = [...slider.querySelectorAll<HTMLElement>("[data-phrases]")];
  onFrameScroll(() => {
    const top = documentTop(slider);
    const start = top - window.innerHeight;
    const end = top + slider.offsetHeight;
    const progress = clamp((window.scrollY - start) / (end - start), 0, 1);
    for (const row of rows) {
      const direction = Number(row.dataset.phrases);
      const offset = 150 * direction + -300 * direction * progress;
      row.style.translate = `${offset}px 0`;
    }
  });
}

function startContactForm(form: HTMLFormElement): void {
  const button = form.querySelector<HTMLElement>(".submit-btn");
  const label = form.querySelector<HTMLElement>(".btn-text");
  const email = document.querySelector<HTMLAnchorElement>("[data-email]");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") ?? "");
    const sender = String(data.get("email") ?? "");
    const message = String(data.get("message") ?? "");
    if (!(name && sender && message) || label?.textContent === "Thanks") {
      return;
    }
    button?.classList.add("active");
    if (label) {
      label.textContent = "Thanks";
    }
    const address = email?.href.replace(/^mailto:/, "") ?? "";
    const subject = encodeURIComponent(`Message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${sender}`);
    globalThis.location.href = `mailto:${address}?subject=${subject}&body=${body}`;
  });
}

export function startSections(): void {
  const accordion = document.querySelector<HTMLElement>("[data-accordion]");
  if (accordion) {
    startAccordion(accordion);
  }
  const gallery = document.querySelector<HTMLElement>("[data-gallery]");
  if (gallery) {
    startGallery(gallery);
  }
  const slider = document.querySelector<HTMLElement>("[data-slider]");
  if (slider) {
    startSlider(slider);
  }
  const form = document.querySelector<HTMLFormElement>("[data-contact-form]");
  if (form) {
    startContactForm(form);
  }
}
