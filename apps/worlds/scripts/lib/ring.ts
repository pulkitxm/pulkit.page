import { onDrag } from "./drag.ts";
import { createRingRenderer, projectCard, type RingLayout } from "./gl/ring.ts";
import { createStage, still } from "./stage.ts";

const rest = 3400;

function planLayout(width: number, height: number): RingLayout {
  const wide = width > 860;
  const front = wide ? Math.min(width * 0.33, height * 0.56) : width * 0.78;
  const focal = wide ? width * 0.92 : width * 1.75;
  const arc = (front * 0.83) / focal;
  const spread = (height * (wide ? 0.53 : 0.46)) / 1.558;
  return {
    width,
    height,
    focal,
    arc,
    rise: arc * 0.625,
    tilt: spread / focal,
    middle: (wide ? 0.73 : 0.7) - spread / 0.83 / height,
  };
}

export function startRing(section: HTMLElement): void {
  const canvas = section.querySelector("canvas");
  const links = [...section.querySelectorAll<HTMLAnchorElement>(".ring a")];
  if (!canvas) {
    return;
  }
  createStage(canvas, ({ gl }) => {
    const renderer = createRingRenderer(
      gl,
      links.map((link) => link.dataset.image ?? ""),
    );
    const step = (Math.PI * 2) / links.length;
    let turn = -1.6;
    let goal = 0;
    let waited = 0;
    let held = false;
    let throwing = 0;
    onDrag(section, {
      move: (distance, elapsed) => {
        held = true;
        const angle = (distance / Math.max(520, innerWidth * 0.62)) * -1;
        goal += angle / step;
        turn += angle / step;
        throwing = angle / step / elapsed;
      },
      release: () => {
        held = false;
        goal = Math.round(goal + throwing * 220);
        waited = -1800;
      },
    });
    for (const [index, link] of links.entries()) {
      link.addEventListener("focus", () => {
        if (link.matches(":focus-visible")) {
          const gap = (((index - goal) % links.length) + links.length) % links.length;
          goal = Math.round(goal + (gap > links.length / 2 ? gap - links.length : gap));
          waited = -6000;
        }
      });
    }
    return ({ width, height, ratio, delta, show }) => {
      const layout = planLayout(width, height);
      if (!(held || still)) {
        waited += show > 0.7 ? delta : 0;
        if (waited > rest) {
          waited = 0;
          goal = Math.round(goal) + 1;
        }
      }
      if (!held) {
        turn += (goal - turn) * (1 - 0.9962 ** delta);
      }
      const angles = links.map((_link, index) => (index - turn) * step);
      renderer.draw(layout, angles, ratio, show);
      for (const [index, link] of links.entries()) {
        const angle = angles[index] ?? 0;
        const near = Math.cos(angle);
        const card = projectCard(layout, angle);
        link.classList.toggle("front", near > 0.985);
        link.classList.toggle("reachable", near > 0.5);
        link.style.width = `${card.width}px`;
        link.style.height = `${card.height}px`;
        link.style.transform = `translate(${card.x - card.width / 2}px, ${card.y - card.height / 2}px)`;
      }
    };
  });
}
