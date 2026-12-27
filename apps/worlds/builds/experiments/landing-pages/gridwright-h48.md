# Gridwright

Imagine a developer platform that dresses like graph paper. Gridwright is fictional, and its page mixes a crosshatched background, visible column lines, square borders and terminal green. It covers service modules, plans, questions and a waitlist form with a paper envelope beside it.

## How it works

Two fixed layers build the backdrop: crossed `repeating-linear-gradient` hatching with a slight blur, and a six-column grid of vertical rules. The top status bar is filled with 50 small cells placed at random on a 10px grid, each with its own blink speed.

The hero editor types its lines with chained `setTimeout` calls, one character every 14ms, just above a blinking cursor. The envelope is pure CSS. Its flap is a `clip-path` triangle that rotates on the X axis, then a postcard springs out with an overshoot curve.

## Details to look for

- Scroll to the waitlist and the envelope opens. A valid submit replays it.
- Buttons have hard offset shadows that collapse as the button moves into them on hover.
- The FAQ uses native `details` elements, so it works with the keyboard and without scripts.
- With reduced motion on, the terminal text prints at once and the status cells are never created.
