const ease = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";

function reducedMotion(): boolean {
  return globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function activeKey(): string {
  const path = globalThis.location.pathname.replace(/\/$/, "");
  const links = document.querySelectorAll<HTMLAnchorElement>("[data-nav-link]");
  for (const link of links) {
    const url = (link.getAttribute("href") ?? "").replace(/\/$/, "");
    if (url && path.startsWith(url)) {
      return link.dataset.navLink ?? "";
    }
  }
  return "";
}

function markActive(): void {
  const body = document.body;
  if (!body.dataset.nav) {
    const key = activeKey();
    if (key) {
      body.dataset.nav = key;
    }
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-nav-link]")) {
    if (link.dataset.navLink === body.dataset.nav) {
      link.setAttribute("aria-current", "page");
    }
  }
}

function initDomainMenu(): void {
  const trigger = document.querySelector<HTMLButtonElement>("[data-domain-trigger]");
  const menu = document.querySelector<HTMLElement>("[data-domain-menu]");
  if (!(trigger && menu)) {
    return;
  }
  const items = Array.from(menu.querySelectorAll<HTMLAnchorElement>("[role=menuitem]"));
  const setOpen = (open: boolean, focusFirst = false) => {
    menu.classList.toggle("hidden", !open);
    trigger.setAttribute("aria-expanded", String(open));
    trigger.dataset.state = open ? "open" : "closed";
    menu.dataset.state = open ? "open" : "closed";
    if (open) {
      if (focusFirst) {
        items[0]?.focus();
      } else {
        menu.focus({ preventScroll: true });
      }
    }
  };
  menu.tabIndex = -1;
  trigger.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
      return;
    }
    event.preventDefault();
    setOpen(menu.classList.contains("hidden"));
  });
  trigger.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true, true);
    }
  });
  menu.addEventListener("keydown", (event) => {
    const index = items.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === "Escape" || event.key === "Tab") {
      setOpen(false);
      trigger.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(index + 1) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length]?.focus();
    }
  });
  for (const item of items) {
    item.addEventListener("pointermove", () => item.focus({ preventScroll: true }));
    item.addEventListener("pointerleave", () => menu.focus({ preventScroll: true }));
  }
  document.addEventListener("pointerdown", (event) => {
    const target = event.target as Node;
    if (!(menu.contains(target) || trigger.contains(target))) {
      setOpen(false);
    }
  });
}

function initIntentDropdown(): void {
  const root = document.querySelector<HTMLElement>("[data-intent-dropdown]");
  const trigger = root?.querySelector<HTMLElement>("[data-intent-trigger]");
  const menu = root?.querySelector<HTMLElement>("[data-intent-menu]");
  if (!(root && trigger && menu)) {
    return;
  }
  const delay = 150;
  let lastY = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
  const close = () => menu.classList.add("hidden");
  document.addEventListener(
    "mousemove",
    (event) => {
      lastY = event.clientY;
    },
    { passive: true },
  );
  trigger.addEventListener("mouseenter", () => {
    cancel();
    menu.classList.remove("hidden");
  });
  trigger.addEventListener("mouseleave", (event) => {
    const down = event.clientY - lastY > 0;
    timer = setTimeout(() => {
      if (down) {
        timer = setTimeout(close, delay * 2);
      } else {
        close();
      }
    }, delay);
  });
  menu.addEventListener("mouseenter", cancel);
  menu.addEventListener("mouseleave", () => {
    timer = setTimeout(close, delay);
  });
  trigger.addEventListener("click", () => {
    cancel();
    menu.classList.toggle("hidden");
  });
}

function initMobileMenu(): void {
  const toggle = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
  const menu = document.querySelector<HTMLElement>("[data-mobile-menu]");
  if (!(toggle && menu)) {
    return;
  }
  const menuIcon = toggle.querySelector<SVGElement>("[data-menu-icon]");
  const closeIcon = toggle.querySelector<SVGElement>("[data-close-icon]");
  let open = false;
  let animation: Animation | undefined;
  const duration = () => (reducedMotion() ? 0 : 150);
  const setOpen = (next: boolean) => {
    if (next === open) {
      return;
    }
    open = next;
    toggle.setAttribute("aria-expanded", String(open));
    menuIcon?.classList.toggle("hidden", open);
    closeIcon?.classList.toggle("hidden", !open);
    animation?.cancel();
    const closed = { clipPath: "inset(0 0 100% 0)", opacity: 0 };
    const shown = { clipPath: "inset(0 0 0 0)", opacity: 1 };
    if (open) {
      menu.classList.remove("hidden");
      animation = menu.animate([closed, shown], { duration: duration(), easing: ease });
      return;
    }
    animation = menu.animate([shown, closed], {
      duration: duration(),
      easing: ease,
      fill: "forwards",
    });
    animation.finished
      .then(() => {
        menu.classList.add("hidden");
        animation?.cancel();
      })
      .catch(() => undefined);
  };
  toggle.addEventListener("click", () => setOpen(!open));
  for (const link of menu.querySelectorAll<HTMLElement>("[data-mobile-link]")) {
    link.addEventListener("click", () => setOpen(false));
  }
  globalThis.matchMedia("(min-width: 1280px)").addEventListener("change", (event) => {
    if (event.matches) {
      setOpen(false);
    }
  });
}

function initScrollProgress(): void {
  const bar = document.querySelector<HTMLElement>("[data-scroll-progress]");
  if (!bar) {
    return;
  }
  const progress = () => {
    const el = document.scrollingElement ?? document.documentElement;
    const height = el.scrollHeight - globalThis.innerHeight;
    return height > 0 ? el.scrollTop / height : 0;
  };
  let value = progress();
  let target = value;
  let velocity = 0;
  let last = 0;
  let frame = 0;
  bar.style.transform = `scaleX(${value})`;
  bar.classList.remove("scale-x-0");
  const step = (time: number) => {
    const dt = Math.min(0.064, last ? (time - last) / 1000 : 1 / 60);
    last = time;
    const steps = Math.max(1, Math.ceil(dt / 0.002));
    const h = dt / steps;
    for (let i = 0; i < steps; i += 1) {
      const force = -300 * (value - target) - 40 * velocity;
      velocity += force * h;
      value += velocity * h;
    }
    if (Math.abs(target - value) < 0.0005 && Math.abs(velocity) < 0.005) {
      value = target;
      velocity = 0;
      frame = 0;
      last = 0;
    } else {
      frame = requestAnimationFrame(step);
    }
    bar.style.transform = `scaleX(${value})`;
  };
  globalThis.addEventListener(
    "scroll",
    () => {
      target = progress();
      if (!frame) {
        frame = requestAnimationFrame(step);
      }
    },
    { passive: true },
  );
  requestAnimationFrame(() => {
    bar
      .animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "linear" })
      .finished.then(
        () => bar.classList.remove("opacity-0"),
        () => undefined,
      );
    bar.classList.remove("opacity-0");
  });
}

function initScrollState(): void {
  const trigger = document.querySelector<HTMLElement>("[data-domain-trigger]");
  const top = document.querySelector<HTMLButtonElement>("[data-scroll-top]");
  const update = () => {
    const y = document.scrollingElement?.scrollTop ?? globalThis.scrollY;
    if (trigger) {
      trigger.classList.toggle("opacity-90", y > 100);
      trigger.classList.toggle("opacity-100", y <= 100);
    }
    if (top) {
      const visible = y > 300;
      top.classList.toggle("pointer-events-none", !visible);
      top.classList.toggle("translate-y-50", !visible);
    }
  };
  globalThis.addEventListener("scroll", update, { passive: true });
  update();
  top?.addEventListener("click", () => {
    globalThis.scrollTo({ behavior: "instant", top: 0 });
  });
}

export function initNavbar(): void {
  markActive();
  initDomainMenu();
  initIntentDropdown();
  initMobileMenu();
  initScrollProgress();
  initScrollState();
}
