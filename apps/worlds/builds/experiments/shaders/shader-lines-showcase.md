# Shader Lines

Streaks of ember, gold and cyan light race across a dark page in blocky columns. The page presents a single shader line effect, with a live demo box, a speed control and tabs for the source code.

## How it works

The fragment shader first snaps its coordinates to a coarse mosaic with `floor`, so the picture is built from small blocks. Each column then gets a random time offset, which is what makes the lines look scattered. For every colour channel the shader adds five thin lines, each brighter the closer it is to a moving ring, and the channels are written out in swapped order.

The React component keeps speed in a ref, so one control can drive the hero, the demo box and the footer without rebuilding the scene. A `ResizeObserver` fits the canvas to its box, and the pixel ratio is capped at 2.

## Details to look for

- Switch the speed between Calm, 1x and Fast. All the canvases change together.
- The footer runs the same effect at 70% of the chosen speed.
- The header gains a blurred background after a short scroll.
- Tabs show the usage example, the component and the fragment shader.
