# Lantern Loft Tutoring

Lantern & Loft is a pretend tutoring studio that teaches children one to one at home. The page is written for parents, on cream paper with a dotted pattern like an exercise book. Indigo, amber, sage and lavender mark the different subjects.

## How it works

The dotted paper is a radial gradient repeated every 22 pixels and fixed in place, so the content scrolls over it. A hand-drawn SVG line sits under one word of the headline, and a skewed gradient panel glows behind the hero.

Reveal timing is worked out by script. It keeps a `Map` of parent elements and counts how many children of each it has seen, then gives every sibling 0.09 seconds more delay than the last. The program rows alternate sides by setting `direction: rtl` on the grid and setting it back on the children.

## Details to look for

- Small stars spin slowly between the phrases in the moving strip.
- The arrow chip inside buttons turns 45 degrees on hover.
- Tap outside the mobile menu, or on a link, and it closes.
- Reduced motion stops the animation, and keyboard focus has a visible outline.
