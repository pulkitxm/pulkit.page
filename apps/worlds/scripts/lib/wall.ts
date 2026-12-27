import { createWallRenderer } from "./gl/wall.ts";
import { createStage, still } from "./stage.ts";
import { smooth } from "./voxel/noise.ts";

export function startWall(section: HTMLElement): void {
  const canvas = section.querySelector("canvas");
  if (!canvas) {
    return;
  }
  createStage(canvas, ({ gl }) => {
    const draw = createWallRenderer(gl, "/assets/wall.webp");
    const lean: [number, number] = [0, 0];
    let morph = 0;
    let goalShape = 0;
    let waited = 0;
    return ({ width, height, delta, time, show, cursor }) => {
      const wide = width > 860;
      const goal =
        still || cursor[0] < -999
          ? [0, 0]
          : [(cursor[0] / width) * 2 - 1, (cursor[1] / height) * 2 - 1];
      for (const axis of [0, 1] as const) {
        lean[axis] += ((goal[axis] ?? 0) - lean[axis]) * (1 - 0.996 ** delta);
      }
      waited += show > 0.6 && !still ? delta : 0;
      if (waited > 6400) {
        waited = 0;
        goalShape = 1 - goalShape;
      }
      const stride = delta / 2100;
      morph += Math.max(-stride, Math.min(stride, goalShape - morph));
      draw({
        width,
        height,
        x: wide ? width * 0.715 : width * 0.5,
        y: wide ? height * 0.5 : height * 0.31,
        scale: wide
          ? Math.min((width * 0.5) / 24, (height * 0.92) / 24)
          : Math.min((width * 0.98) / 24, (height * 0.5) / 24),
        show: smooth(0.2, 1, show),
        time,
        morph,
        lean,
        cursor,
      });
    };
  });
}
