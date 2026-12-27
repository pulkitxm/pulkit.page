# Orbital Frequency Summit

Here is an event page for Orbital Frequency, a fictional two-day build event about satellites and deep-space signals. It looks like a mission console: near-black background, a faint grid, amber headings and small green status lights. The page covers challenge tracks, a schedule, mentors, passes and an FAQ.

## How it works

The background is a fixed `canvas` with up to 160 stars. Each star has its own size, drift and phase, and a sine wave changes its brightness over time. Stars that leave one edge come back on the other. The canvas scales for sharp screens, with the pixel ratio capped at 2.

The hero instrument is plain CSS. Four rings spin at different speeds and in opposite directions, and a `conic-gradient` with a radial mask makes the radar sweep. Track cards take their accent from a `--c` variable, and `color-mix()` turns that colour into the glow and shadow. Observers handle the staggered reveals and the number counters.

## Details to look for

- Watch the thin amber bar: its width follows how far you have scrolled.
- Hover a mentor portrait to bring it from greyscale to colour.
- The FAQ uses native `details` elements, so it opens with the keyboard, and the plus icon rotates when open.
- With reduced motion on, the stars are drawn once and stay still.
