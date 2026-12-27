# Neo Brutalism Loud System

Thick black borders, flat red, yellow and violet blocks, and shadows with no blur set the tone here. The page presents LOUDHOUSE, a fictional component kit for people who want a loud website. It shows the tokens, a playground of live parts, pricing and a request form.

## How it works

The colours and the shadow scale live in one Tailwind CSS `@theme` block. Shadows are solid black offsets from 4px to 16px, and dark sections swap them for white ones. Buttons feel mechanical because the press state moves them 6px down and right, the same distance as their shadow, while the shadow disappears.

Textures are plain CSS gradients: halftone dots, grids and hatching, plus a faint SVG noise layer. The hero triangle is two `clip-path` shapes, a black one behind a smaller red one, since a normal border cannot follow a clipped edge. Hollow headings use `-webkit-text-stroke`.

## Details to look for

- Press and hold a button to see it land exactly on its own shadow.
- Focus a form field and it fills with yellow.
- Hover a badge to twist it by 12 degrees.
- Reduced motion replaces the scrolling marquee with a still row and shows final numbers.
