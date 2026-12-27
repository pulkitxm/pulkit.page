# Botanical Organic Serif

Verdant is an imagined studio that sells slow-grown plants and hand-thrown pots. The page is set in Playfair Display on warm paper tones, with sage, forest green and terracotta accents. Arched picture frames, soft shadows and offset cards give it the feel of a printed journal.

## How it works

Shapes come from CSS: an arch is a 200px radius on the top corners, and the image slots are filled with patterns instead of photos. A fixed layer of SVG `feTurbulence` noise at 4% opacity adds paper grain over the whole page.

The vine dividers are SVG paths. When one scrolls into view, its `stroke-dashoffset` runs from 1600 to 0 over 2.4 seconds, then five leaves fade in one after another. Their positions come from a sine function that follows the curve. Other sections use a shared `Reveal` component built on `IntersectionObserver`, and every second card is pushed down on wider screens to break the grid.

## Details to look for

- Scroll slowly past the dividers to watch the stem draw itself and the leaves appear.
- Hover an arched frame and the picture inside scales up slowly.
- The mobile menu drops down as a rounded sheet and closes with Escape or a tap outside.
- Reduced motion shows all content at once and skips the number count-up.
