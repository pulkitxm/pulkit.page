import { startFinale } from "./lib/finale.ts";
import { startHero } from "./lib/hero.ts";
import { revealWords } from "./lib/reveal.ts";
import { startRing } from "./lib/ring.ts";
import { startWall } from "./lib/wall.ts";

const sections = {
  hero: startHero,
  builds: startRing,
  posts: startWall,
  contact: startFinale,
};

revealWords();
for (const [id, start] of Object.entries(sections)) {
  const section = document.getElementById(id);
  if (section) {
    start(section);
  }
}
