import { createIslandRenderer, type IslandMesh } from "./gl/island.ts";
import { createSeaRenderer } from "./gl/sea.ts";
import { createStage, still } from "./stage.ts";
import type { IslandId } from "./voxel/islands/index.ts";
import { clamp, smooth } from "./voxel/noise.ts";
import { loadWorld } from "./worlds.ts";

interface Place {
  x: number;
  y: number;
  scale: number;
  far: number;
}

const wideSpots = [
  { x: -0.375, scale: 1.12, far: 0 },
  { x: -0.212, scale: 0.8, far: 1 },
  { x: -0.074, scale: 0.94, far: 0.5 },
  { x: 0.08, scale: 0.86, far: 0.7 },
  { x: 0.215, scale: 0.8, far: 1 },
  { x: 0.375, scale: 1.12, far: 0 },
];

function placeIslands(width: number, height: number): Place[] {
  if (width > 860) {
    const span = Math.min(width, height * 1.75);
    return wideSpots.map(({ x, scale, far }) => ({
      x: width / 2 + x * span,
      y: height * 0.665 - far * height * 0.03,
      scale: (scale * span) / 1290,
      far,
    }));
  }
  return wideSpots.map((_spot, index) => {
    const lower = index % 2;
    return {
      x: width * (0.19 + Math.floor(index / 2) * 0.31),
      y: height * (lower ? 0.735 : 0.545),
      scale: (width / 390) * (lower ? 0.6 : 0.52),
      far: 1 - lower,
    };
  });
}

export function startFinale(section: HTMLElement): void {
  const canvas = section.querySelector("canvas");
  const links = [...section.querySelectorAll<HTMLAnchorElement>("[data-world]")];
  if (!canvas) {
    return;
  }
  createStage(canvas, ({ gl }) => {
    const renderer = createIslandRenderer(gl);
    const sea = createSeaRenderer(gl);
    const items = links.map((link) => ({
      link,
      mesh: undefined as IslandMesh | undefined,
      build: 0,
      lift: 0,
      wanted: false,
    }));
    let loading = false;
    const load = () => {
      if (loading || scrollY < innerHeight * 0.4) {
        return;
      }
      loading = true;
      for (const item of items) {
        loadWorld(item.link.dataset.world as IslandId).then((world) => {
          item.mesh = renderer.upload(world.half);
        });
      }
    };
    addEventListener("scroll", load, { passive: true });
    load();
    for (const item of items) {
      const want = (wanted: boolean) => () => {
        item.wanted = wanted;
      };
      item.link.addEventListener("pointerenter", want(true));
      item.link.addEventListener("pointerleave", want(false));
      item.link.addEventListener("focus", want(true));
      item.link.addEventListener("blur", want(false));
    }
    let size = "";
    return (frame) => {
      const { width, height, delta, show, time } = frame;
      const places = placeIslands(width, height);
      if (size !== `${width}x${height}`) {
        size = `${width}x${height}`;
        for (const [index, { link }] of items.entries()) {
          const place = places[index];
          if (place) {
            link.style.left = `${place.x - place.scale * 98}px`;
            link.style.top = `${place.y - place.scale * 120}px`;
            link.style.width = `${place.scale * 196}px`;
            link.style.height = `${place.scale * 200}px`;
          }
        }
      }
      const busy = items.some((item) => item.wanted);
      const order = items
        .map((item, index) => ({ item, index, place: places[index] }))
        .sort((left, right) => (right.place?.far ?? 0) - (left.place?.far ?? 0));
      for (const { item, index, place } of order) {
        if (!(item.mesh && place)) {
          continue;
        }
        const goal = show > 0.55 ? 1 : 0;
        item.build = still
          ? 1
          : clamp(item.build + ((goal * 2 - 1) * delta) / (1900 + index * 160));
        item.lift += (Number(item.wanted) - item.lift) * (1 - 0.99 ** delta);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        renderer.draw(
          {
            mesh: item.mesh,
            x: place.x,
            y: place.y - item.lift * 16,
            scale: place.scale * (1 + item.lift * 0.09),
            yaw: (index / 5 - 0.5) * -0.5 + Math.sin(time * 0.21 + index * 1.3) * 0.22,
            build: item.build,
            leave: 0,
            lit: (1.08 - place.far * 0.16) * (busy ? 0.5 + 0.62 * item.lift : 1),
            bob: Math.sin(time * 0.8 + index * 1.7) * 3.4,
          },
          frame,
        );
      }
      gl.clear(gl.DEPTH_BUFFER_BIT);
      sea(frame, height * (width > 860 ? 0.735 : 0.6), smooth(0.35, 0.95, show));
    };
  });
}
