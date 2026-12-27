import { onDrag } from "./lib/drag.ts";
import { createIslandRenderer, type IslandMesh } from "./lib/gl/island.ts";
import { createSkyRenderer } from "./lib/gl/sky.ts";
import { createStage, still } from "./lib/stage.ts";
import { loadWorld } from "./lib/worlds.ts";

const canvas = document.querySelector("canvas");
const prose = document.querySelector(".bio");
if (canvas && prose) {
  createStage(canvas, ({ gl }) => {
    const renderer = createIslandRenderer(gl);
    const sky = createSkyRenderer(gl);
    let mesh: IslandMesh | undefined;
    let build = 0;
    let turned = 0;
    let held = false;
    loadWorld("delhi").then((world) => {
      mesh = renderer.upload(world.full);
    });
    onDrag(canvas, {
      move: (distance) => {
        held = true;
        turned += distance * 0.0075;
      },
      release: () => {
        held = false;
      },
    });
    return (frame) => {
      if (!mesh) {
        return;
      }
      const { width, height, delta, time } = frame;
      const box = prose.getBoundingClientRect();
      const wide = width > 860;
      build = still ? 1 : Math.min(1, build + delta / 3000);
      turned *= held ? 1 : 0.9994 ** delta;
      const scale = wide
        ? Math.min((width * 0.54) / 208, (height * 0.86) / 236)
        : Math.min((width * 1.02) / 208, (height * 0.46) / 236);
      const x = wide ? width * 0.3 : width * 0.5;
      const y = wide ? height * 0.6 : height * 0.31;
      sky.draw(
        {
          from: 1,
          to: 1,
          blend: 0,
          intro: build,
          x,
          y: y - scale * 30,
          scale: scale * 88,
          fade: wide ? [height * 0.6, height * 0.96] : [height * 0.36, height * 0.52],
          text: [box.left, box.top, box.bottom],
          textSide: wide ? "right" : "none",
        },
        frame,
        wide ? 7 : 6,
      );
      renderer.draw(
        {
          mesh,
          x,
          y,
          scale,
          yaw: turned + Math.sin(time * 0.17) * 0.3 - 0.05,
          build,
          leave: 0,
          lit: 1,
          bob: Math.sin(time * 0.8) * scale * 1.6,
        },
        frame,
      );
    };
  });
}
