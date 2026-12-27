import { createPatternRenderer, patternFor } from "./gl/pattern.ts";
import { createStage, still } from "./stage.ts";

export function startPattern(canvas: HTMLCanvasElement): (name: string) => void {
  let from = patternFor(canvas.dataset.pattern ?? "");
  let to = from;
  let blend = 1;
  createStage(canvas, ({ gl }) => {
    const draw = createPatternRenderer(gl);
    return (frame) => {
      blend = still ? 1 : Math.min(1, blend + frame.delta / 900);
      draw(from, to, blend, frame.width > 860, frame);
    };
  });
  return (name) => {
    from = to;
    to = patternFor(name);
    blend = 0;
  };
}
