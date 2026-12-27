# Scaffold Ready Splash

This is a starter screen for a new front-end project, the page a developer sees before adding a first component. It is dark, with a violet and blue glow, a drifting grid and a small terminal window. A checklist, a file tree and an empty drop area fill the rest.

## How it works

The background is built from layers. Two radial gradients set the colour, a 64px line grid slides behind a `mask-image` that fades its edges, and two blurred circles move on 16 and 19 second loops. SVG noise and an inset shadow finish it.

A small `useTypewriter` hook types the terminal command one character every 34 milliseconds after a short delay. When it is done, the caret starts to blink and the ready line fades in. Framer Motion staggers the page sections through one shared variant that takes an index. The checklist waits until it scrolls into view.

## Details to look for

- Watch the terminal: a faint sheen crosses the window while the command types.
- The green status dot sends out a slow pulse ring.
- Hover the drop area to see its border and background turn violet.
- With reduced motion, the full command appears at once and the grid, glow and rings stay still.
