import { onDrag } from "./drag.ts";
import { createIslandRenderer, type IslandMesh } from "./gl/island.ts";
import { createSkyRenderer } from "./gl/sky.ts";
import { createStage, still } from "./stage.ts";
import type { IslandId } from "./voxel/islands/index.ts";
import { clamp } from "./voxel/noise.ts";
import { loadWorld } from "./worlds.ts";

const hold = 7600;
const change = 2700;
const introLength = 3000;

export function startHero(section: HTMLElement): void {
  const canvas = section.querySelector("canvas");
  const title = section.querySelector("h1");
  const actions = section.querySelector<HTMLElement>(".actions");
  const captions = [...section.querySelectorAll<HTMLElement>("[data-world]")];
  const picks = [...section.querySelectorAll<HTMLButtonElement>("[data-pick]")];
  const order = captions.map((caption) => caption.dataset.world as IslandId);
  if (!(canvas && title && actions)) {
    return;
  }
  const mark = (index: number) => {
    for (const [position, caption] of captions.entries()) {
      caption.toggleAttribute("data-on", position === index);
      caption.inert = position !== index;
    }
    for (const [position, pick] of picks.entries()) {
      pick.setAttribute("aria-current", String(position === index));
    }
  };

  createStage(canvas, ({ gl }) => {
    const sky = createSkyRenderer(gl);
    const renderer = createIslandRenderer(gl);
    const meshes = new Map<number, IslandMesh>();
    const pending = new Set<number>();
    const spin = { yaw: still ? 0.1 : -0.5, speed: 0, held: false };
    let current = 0;
    let next = -1;
    let elapsed = 0;
    let intro = 0;

    const load = (index: number) => {
      const id = order[index];
      if (!id || pending.has(index)) {
        return;
      }
      pending.add(index);
      loadWorld(id).then((world) => meshes.set(index, renderer.upload(world.full)));
    };
    const go = (index: number) => {
      if (next >= 0 || index === current) {
        return;
      }
      load(index);
      next = index;
      elapsed = 0;
      mark(index);
    };
    load(0);
    mark(0);
    for (const [index, pick] of picks.entries()) {
      pick.addEventListener("click", () => go(index));
      pick.addEventListener("pointerenter", () => load(index));
    }
    onDrag(canvas, {
      move: (distance, time) => {
        spin.held = true;
        spin.yaw += distance * 0.0075;
        spin.speed = (distance * 0.0075) / time;
      },
      release: () => {
        spin.held = false;
      },
    });

    return (frame) => {
      const { width, height, delta, time } = frame;
      const wide = width > 860;
      if (meshes.has(0)) {
        intro = still ? 1 : Math.min(1, intro + delta / introLength);
      }
      if (intro === 1) {
        load((current + 1) % order.length);
        const ready = next < 0 || meshes.has(next);
        elapsed += ready ? delta : 0;
      }
      if (next >= 0 && (elapsed >= change || (still && meshes.has(next)))) {
        current = next;
        next = -1;
        elapsed = 0;
      } else if (next < 0 && !still && !spin.held && elapsed > hold) {
        go((current + 1) % order.length);
      }
      if (!spin.held) {
        spin.yaw += spin.speed * delta;
        spin.speed *= 0.9955 ** delta;
        const rest = Math.sin(time * 0.17) * 0.42 - 0.1;
        const calm = !still && Math.abs(spin.speed) < 2e-4 ? 1 - 0.9993 ** delta : 0;
        spin.yaw += Math.atan2(Math.sin(rest - spin.yaw), Math.cos(rest - spin.yaw)) * calm;
      }
      const blend = next >= 0 ? clamp(elapsed / change) : 0;
      const scale = wide
        ? Math.min((width * 0.52) / 208, (height * 0.88) / 236)
        : Math.min((width * 1.02) / 208, (height * 0.5) / 236);
      const x = wide ? width * 0.705 : width * 0.5;
      const y = wide ? height * 0.565 : height * 0.33;
      const box = title.getBoundingClientRect();
      const top = canvas.getBoundingClientRect().top;
      sky.draw(
        {
          from: current,
          to: next < 0 ? current : next,
          blend,
          intro,
          x,
          y: y - scale * 26,
          scale: scale * 100,
          fade: wide ? [height * 0.66, height * 0.99] : [height * 0.42, height * 0.58],
          text: wide
            ? [box.right, box.top - top, actions.getBoundingClientRect().bottom - top]
            : [0, 0, 0],
          textSide: wide ? "left" : "none",
        },
        frame,
        wide ? 7 : 6,
      );
      const shared = {
        x,
        y,
        scale,
        yaw: spin.yaw,
        lit: 1,
        bob: Math.sin(time * 0.8) * scale * 1.6,
      };
      const old = meshes.get(current);
      const fresh = meshes.get(next);
      if (old && blend < 0.62) {
        renderer.draw({ ...shared, mesh: old, build: intro, leave: clamp(blend / 0.6) }, frame);
      }
      if (fresh && blend > 0.3) {
        renderer.draw(
          { ...shared, mesh: fresh, build: clamp((blend - 0.3) / 0.7), leave: 0 },
          frame,
        );
      }
    };
  });
}
