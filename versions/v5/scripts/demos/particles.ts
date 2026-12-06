import particleIcons from "../data/particle-icons.json" with { type: "json" };

interface Settings {
  icon: string;
  color: string;
  gap: number;
  size: number;
  max: number;
  radius: number;
  strength: number;
  pull: number;
  damping: number;
}

const icons: Record<string, string> = particleIcons;

const base: Settings = {
  color: "#d4c6ff",
  damping: 0.9,
  gap: 4,
  icon: "rocket",
  max: 4200,
  pull: 0.04,
  radius: 52,
  size: 3.4,
  strength: 0.28,
};

const variants: Record<string, Partial<Settings>> = {
  "svg-particle-github": { color: "#86efac", gap: 3, icon: "github", radius: 45, size: 2.8 },
  "svg-particle-heart": { color: "#fca5a5", damping: 0.88, icon: "heart", max: 2500, pull: 0.055 },
  "svg-particle-react": {
    color: "#93c5fd",
    gap: 3,
    icon: "react",
    radius: 60,
    size: 3.8,
    strength: 0.35,
  },
};

async function sample(
  svg: string,
  width: number,
  height: number,
  gap: number,
  max: number,
): Promise<Float32Array> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    return new Float32Array();
  }
  const ratio = image.width / image.height;
  const maxWidth = width * 0.78;
  const maxHeight = height * 0.78;
  const drawWidth = ratio > maxWidth / maxHeight ? maxWidth : maxHeight * ratio;
  const drawHeight = ratio > maxWidth / maxHeight ? maxWidth / ratio : maxHeight;
  context.drawImage(
    image,
    (width - drawWidth) * 0.5,
    (height - drawHeight) * 0.5,
    drawWidth,
    drawHeight,
  );
  const pixels = context.getImageData(0, 0, width, height).data;
  const points: number[] = [];
  for (let y = 0; y < height; y += gap) {
    for (let x = 0; x < width; x += gap) {
      if ((pixels[(y * width + x) * 4 + 3] ?? 0) >= 40) {
        points.push(x - width * 0.5, height * 0.5 - y);
      }
    }
  }
  const total = points.length / 2;
  if (total <= max) {
    return new Float32Array(points);
  }
  const step = Math.ceil(total / max);
  const reduced: number[] = [];
  for (let i = 0; i < total; i += step) {
    reduced.push(points[i * 2] ?? 0, points[i * 2 + 1] ?? 0);
  }
  return new Float32Array(reduced);
}

function sprite(color: string, size: number): HTMLCanvasElement {
  const pixels = Math.max(Math.ceil(size), 1);
  const canvas = document.createElement("canvas");
  canvas.width = pixels;
  canvas.height = pixels;
  const context = canvas.getContext("2d");
  if (!context) {
    return canvas;
  }
  context.fillStyle = color;
  context.fillRect(0, 0, pixels, pixels);
  const image = context.getImageData(0, 0, pixels, pixels);
  for (let y = 0; y < pixels; y += 1) {
    for (let x = 0; x < pixels; x += 1) {
      const dx = (x + 0.5) / pixels - 0.5;
      const dy = (y + 0.5) / pixels - 0.5;
      const t = Math.min(Math.max(1 - Math.sqrt(dx * dx + dy * dy) / 0.5, 0), 1);
      const alpha = (t * t * (3 - 2 * t)) ** 2;
      image.data[(y * pixels + x) * 4 + 3] = Math.round(alpha * 255);
    }
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

export async function svgParticle(root: HTMLElement, key: string): Promise<void> {
  const settings: Settings = { ...base, ...variants[key] };
  const canvas = root.querySelector("canvas");
  const area = canvas?.closest<HTMLElement>(".rounded-2xl");
  const context = canvas?.getContext("2d");
  if (!(canvas && area && context)) {
    return;
  }
  const width = 400;
  const height = 400;
  const ratio = Math.min(globalThis.devicePixelRatio || 1, 2);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const homes = await sample(
    icons[settings.icon] ?? "",
    width,
    height,
    Math.max(2, settings.gap),
    Math.max(200, settings.max),
  );
  const positions = new Float32Array(homes);
  const velocities = new Float32Array(homes.length);
  const dot = sprite(settings.color, settings.size);
  const mouse = { active: false, x: 0, y: 0 };
  area.addEventListener("pointermove", (event) => {
    const rect = area.getBoundingClientRect();
    mouse.active = true;
    mouse.x = event.clientX - rect.left - width * 0.5;
    mouse.y = height * 0.5 - (event.clientY - rect.top);
  });
  area.addEventListener("pointerleave", () => {
    mouse.active = false;
  });
  let last = performance.now();
  const frame = (now: number) => {
    const speed = Math.min(((now - last) / 1000) * 60, 2.5);
    last = now;
    const radiusSquared = settings.radius * settings.radius;
    for (let i = 0; i < positions.length; i += 2) {
      const px = positions[i] ?? 0;
      const py = positions[i + 1] ?? 0;
      let vx = velocities[i] ?? 0;
      let vy = velocities[i + 1] ?? 0;
      if (mouse.active) {
        const dx = px - mouse.x;
        const dy = py - mouse.y;
        const distanceSquared = dx * dx + dy * dy;
        if (distanceSquared < radiusSquared && distanceSquared > 0.0001) {
          const distance = Math.sqrt(distanceSquared);
          const force = (1 - distance / settings.radius) * settings.strength * speed;
          vx += (dx / distance) * force;
          vy += (dy / distance) * force;
        }
      }
      vx += ((homes[i] ?? 0) - px) * settings.pull * speed;
      vy += ((homes[i + 1] ?? 0) - py) * settings.pull * speed;
      vx *= settings.damping;
      vy *= settings.damping;
      velocities[i] = vx;
      velocities[i + 1] = vy;
      positions[i] = px + vx;
      positions[i + 1] = py + vy;
    }
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.globalCompositeOperation = "lighter";
    const half = dot.width / 2;
    for (let i = 0; i < positions.length; i += 2) {
      context.drawImage(
        dot,
        ((positions[i] ?? 0) + width * 0.5) * ratio - half,
        (height * 0.5 - (positions[i + 1] ?? 0)) * ratio - half,
      );
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
