import {
  animatedUnderline,
  drawPaths,
  notFound,
  partyPopper,
  swapButton,
  themeToggle,
} from "./misc.ts";
import { svgParticle } from "./particles.ts";
import { aurora, cursorSpotlight, fluidTrail, magneticDock, tiltCard } from "./pointer.ts";
import {
  gravityCards,
  horizontalGallery,
  infiniteScroll,
  lineDraw,
  parallax,
  scrollProgress,
  staggerGrid,
  videoScrubber,
} from "./scroll.ts";
import { numberCounter, slideInText, textScramble, typewriter } from "./text.ts";
import { lqip, networkImage, resizable, svgMorphButton } from "./widgets.ts";

const demos: [string, (root: HTMLElement, key: string) => void][] = [
  ["animated-underline", animatedUnderline],
  ["aurora-background", aurora],
  ["cursor-spotlight", cursorSpotlight],
  ["fluid-cursor-trail", fluidTrail],
  ["gravity-scroll-cards", gravityCards],
  ["handwriting-svg", (root) => drawPaths(root, 500, 2000)],
  ["horizontal-scroll-gallery", horizontalGallery],
  ["infinite-circular-scroll", infiniteScroll],
  ["line-draw-svg", lineDraw],
  ["lqip-image", lqip],
  ["magnetic-cursor-dock", magneticDock],
  ["network-image", networkImage],
  ["not-found-page", notFound],
  ["number-counter", numberCounter],
  ["parallax-image", parallax],
  ["party-popper", partyPopper],
  ["resizable-panels", resizable],
  ["scroll-linked-video-scrubber", videoScrubber],
  ["scroll-progress", scrollProgress],
  ["slide-in-text", slideInText],
  ["stagger-reveal-grid", staggerGrid],
  ["svg-morph-button", svgMorphButton],
  [
    "svg-particle",
    (root, key) => {
      svgParticle(root, key);
    },
  ],
  ["swap-button", swapButton],
  ["text-scramble", textScramble],
  ["theme-toggle", themeToggle],
  ["tilt-card-glare", tiltCard],
  ["typewriter", typewriter],
];

export function initDemos(): void {
  for (const root of document.querySelectorAll<HTMLElement>("[data-demo]")) {
    const key = root.dataset.demo ?? "";
    const match = demos.find(([prefix]) => key === prefix || key.startsWith(`${prefix}-`));
    match?.[1](root, key);
  }
}
