# Project Console

Project Console is a status screen for a freshly created React project. It shows a dark dashboard with counters, a file tree, a code panel with the starter `App.tsx`, and a list of tools. The style borrows from terminals: monospace labels, a faint grid and mint and blue accents.

## How it works

The console is plain HTML and CSS placed on top of an empty React app, as a fixed layer that scrolls on its own. A short script adds an `in` class after the first frame, and each block then rises into place 0.1 seconds or so after the last one.

The same script reads `data-count` and `data-suffix` from each counter and eases the number up over 1.1 seconds. The background grid is two linear gradients faded with a radial mask, with two blurred glows and a soft scanline moving over it. Line numbers in the code panel come from a CSS counter, so they are never selected when you copy.

## Details to look for

- Reload the page to watch the counters settle and the panels rise in order.
- Look for the slow scanline, the pulsing status dot and the blinking cursor in the footer.
- Below 860px the panels stack and the counters become a two by two grid.
- Reduced motion shows final values at once and stops every loop.
