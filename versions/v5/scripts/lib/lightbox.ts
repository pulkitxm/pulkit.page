const ease = "cubic-bezier(.4,0,.22,1)";

function source(img: HTMLImageElement): string {
  const candidates = (img.getAttribute("srcset") ?? "")
    .split(",")
    .map((part) => part.trim().split(/\s+/))
    .filter((part) => part[0]);
  const widest = candidates.sort(
    (a, b) => Number.parseFloat(b[1] ?? "0") - Number.parseFloat(a[1] ?? "0"),
  )[0];
  return widest?.[0] ?? img.currentSrc ?? img.src;
}

function open(img: HTMLImageElement): void {
  const previous = document.activeElement as HTMLElement | null;
  const overlay = document.createElement("div");
  overlay.className =
    "fixed inset-0 z-[200] flex cursor-zoom-out items-center justify-center bg-black/90 p-4";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", img.alt || "Image");
  const full = document.createElement("img");
  full.src = source(img);
  full.alt = img.alt;
  full.className = "max-h-full max-w-full select-none object-contain";
  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  close.className =
    "absolute top-3 right-3 flex size-11 items-center justify-center rounded-full text-white/80 transition-colors hover:text-white";
  close.textContent = "×";
  close.classList.add("text-3xl", "leading-none");
  overlay.append(full, close);
  document.body.append(overlay);
  const overflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  const from = img.getBoundingClientRect();
  const to = full.getBoundingClientRect();
  if (to.width && from.width) {
    const scale = from.width / to.width;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    full.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` }, { transform: "none" }],
      { duration: 333, easing: ease },
    );
  }
  overlay.animate(
    [{ backgroundColor: "rgb(0 0 0 / 0)" }, { backgroundColor: "rgb(0 0 0 / 0.9)" }],
    {
      duration: 333,
      easing: ease,
    },
  );
  close.focus();
  const dismiss = () => {
    document.removeEventListener("keydown", onKey);
    const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: ease });
    fade.onfinish = () => {
      overlay.remove();
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
    } else if (event.key === "Tab") {
      event.preventDefault();
      close.focus();
    }
  };
  document.addEventListener("keydown", onKey);
  overlay.addEventListener("click", dismiss);
}

export function initLightbox(): void {
  document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement | null;
    const img = target?.closest<HTMLImageElement>("img[data-lightbox]");
    if (!img || event.defaultPrevented) {
      return;
    }
    event.preventDefault();
    open(img);
  });
}
