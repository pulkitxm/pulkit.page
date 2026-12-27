# Path Study

Thin lines sweep across the screen behind one large headline, and the letters spring into place one at a time. This small playground lets you replay that entrance with four preset headlines, in a light or dark theme. The palette is black, white and grey throughout.

## How it works

Two mirrored sets of 36 SVG paths fill the background. Each curve comes from a formula, so its position, stroke width and opacity shift a little with its index. Framer Motion animates `pathLength`, `pathOffset` and opacity on every path, in a linear loop that lasts between 20 and 30 seconds, so the lines drift out of step.

The headline is split into words and letters. Every letter is a `motion.span` with a spring and a delay based on its position. The title is also the `key` of its wrapper, so changing the preset remounts the block and plays the entrance again.

## Details to look for

- Press the main button or "Next headline" to cycle the presets, or pick one with the dots at the bottom.
- The sun and moon icons rotate past each other when you switch themes.
- Your theme choice is saved in `localStorage` and applied before React loads.
- With reduced motion on, the background lines are drawn in full and stay still.
