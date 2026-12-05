const sunset = [
  ["hsla(15, 90%, 65%, 0.5)", "hsla(350, 80%, 55%, 0.3)", "transparent"],
  ["hsla(45, 95%, 60%, 0.4)", "transparent", "transparent"],
];

export function aurora(root: HTMLElement): void {
  const canvas = root.querySelector("canvas");
  const context = canvas?.getContext("2d");
  if (!(canvas && context)) {
    return;
  }
  const blobs = 5;
  let time = 0;
  const resize = () => {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  };
  resize();
  globalThis.addEventListener("resize", resize);
  const frame = () => {
    time += 0.01;
    const w = canvas.width;
    const h = canvas.height;
    context.clearRect(0, 0, w, h);
    for (let i = 0; i < blobs; i += 1) {
      const [c1, c2, c3] = sunset[i % sunset.length] ?? [];
      const phase = (i / blobs) * Math.PI * 2 + time;
      const x = w / 2 + Math.sin(phase) * (w * 0.2) + Math.cos(time * 0.5) * (w * 0.1);
      const y = h / 2 + Math.cos(phase * 0.7) * (h * 0.2) + Math.sin(time * 0.3) * (h * 0.1);
      const gradient = context.createRadialGradient(x, y, 0, x, y, Math.max(w, h) * 0.4);
      gradient.addColorStop(0, c1 ?? "transparent");
      gradient.addColorStop(0.5, c2 ?? "transparent");
      gradient.addColorStop(1, c3 ?? "transparent");
      context.fillStyle = gradient;
      context.fillRect(0, 0, w, h);
    }
    context.globalCompositeOperation = "screen";
    for (let i = 0; i < 2; i += 1) {
      const phase = (i / 2) * Math.PI + time * 0.8;
      const x = w / 2 + Math.sin(phase * 1.2) * (w * 0.15);
      const y = h / 2 + Math.cos(phase * 0.9) * (h * 0.15);
      const gradient = context.createRadialGradient(x, y, 0, x, y, Math.max(w, h) * 0.35);
      gradient.addColorStop(0, sunset[i]?.[0] ?? "transparent");
      gradient.addColorStop(1, "transparent");
      context.fillStyle = gradient;
      context.fillRect(0, 0, w, h);
    }
    context.globalCompositeOperation = "source-over";
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export function cursorSpotlight(root: HTMLElement): void {
  const area = root.querySelector<HTMLElement>("[role=img]");
  const light = area?.children[1];
  if (!(area && light instanceof HTMLElement)) {
    return;
  }
  area.addEventListener("mousemove", (event) => {
    const rect = area.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    light.style.background = `radial-gradient(circle 100px at ${x}% ${y}%, rgba(255,255,255,0.25) 0%, transparent 60%)`;
    light.style.opacity = "1";
  });
  area.addEventListener("mouseleave", () => {
    light.style.opacity = "0";
  });
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export function fluidTrail(root: HTMLElement): void {
  const canvas = root.querySelector("canvas");
  const container = canvas?.parentElement;
  const context = canvas?.getContext("2d");
  if (!(canvas && container && context)) {
    return;
  }
  let particles: Particle[] = [];
  const resize = () => {
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
  };
  resize();
  new ResizeObserver(resize).observe(container);
  globalThis.addEventListener("mousemove", (event: MouseEvent) => {
    const rect = container.getBoundingClientRect();
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (outside) {
      return;
    }
    for (let i = 0; i < 3; i += 1) {
      particles.push({
        life: 1,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      });
    }
  });
  const frame = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    const next: Particle[] = [];
    for (const particle of particles) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life -= 0.02;
      particle.vy += 0.2;
      if (particle.life > 0) {
        next.push(particle);
        context.globalAlpha = particle.life;
        context.fillStyle = "#8b5cf6";
        context.beginPath();
        context.arc(particle.x, particle.y, 4, 0, Math.PI * 2);
        context.fill();
      }
    }
    particles = next;
    context.globalAlpha = 1;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export function magneticDock(root: HTMLElement): void {
  const dock = root.querySelector<HTMLElement>(".backdrop-blur-xl");
  if (!dock) {
    return;
  }
  const items = [...dock.querySelectorAll<HTMLElement>(":scope > .isolate")];
  let mouse = { x: -9999, y: -9999 };
  dock.addEventListener("mousemove", (event) => {
    const rect = dock.getBoundingClientRect();
    mouse = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  });
  dock.addEventListener("mouseleave", () => {
    mouse = { x: -9999, y: -9999 };
  });
  const frame = () => {
    const rect = dock.getBoundingClientRect();
    for (const item of items) {
      const box = item.getBoundingClientRect();
      const dx = mouse.x - (box.left - rect.left + box.width / 2);
      const dy = mouse.y - (box.top - rect.top + box.height / 2);
      const factor = Math.max(1 - Math.sqrt(dx * dx + dy * dy) / 90, 0);
      const scale = 1 + factor * 0.6;
      item.style.transform = factor > 0 ? `translateY(${-factor * 16}px) scale(${scale})` : "none";
      item.style.zIndex = String(scale > 1 ? Math.round(10 + (scale - 1) * 100) : 0);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function clampRange(value: number, limit: number): number {
  return Math.min(Math.max(value, -0.5), 0.5) * 2 * limit;
}

export function tiltCard(root: HTMLElement): void {
  const card = root.querySelector<HTMLElement>(".relative.overflow-hidden");
  const glare = card?.firstElementChild;
  if (!(card && glare instanceof HTMLElement)) {
    return;
  }
  const set = (x: number, y: number) => {
    card.style.transform = `perspective(800px) rotateX(${-clampRange(y, 12)}deg) rotateY(${clampRange(x, 12)}deg)`;
    glare.style.transform = `translateX(${clampRange(x, 50)}px) translateY(${clampRange(y, 50)}px)`;
  };
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    set(
      (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2),
      (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2),
    );
  });
  card.addEventListener("mouseleave", () => set(0, 0));
}
