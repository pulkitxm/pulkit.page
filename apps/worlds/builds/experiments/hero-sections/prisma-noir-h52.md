# Prisma Noir

Blurred amber, pink, blue, orange and violet light drifts behind a thin grid on a nearly black page. This is a portfolio hero for Marlowe König, an invented creative director, and its headline keeps swapping its last word. A small "discover" button opens a full-screen menu.

## How it works

Five coloured circles with `mix-blend-mode: screen` sit inside one wrapper that has a 100px blur and a slow keyframe loop. The script eases the pointer offset into `--px` and `--py`, and the keyframes read those variables, so drift and parallax work together on one element. The star moves the opposite way at half the distance.

The changing word is a column of lines behind a one-line window. The keyframes shift it up by one `--row-h` at a time, and a copy of the first word at the end hides the restart. The menu rows are generated from an array, each with a doubled ticker for its hover state.

## Details to look for

- Open the menu and hover a row: it turns white and a strip of text and pictures scrolls through it.
- Press Escape or "Close menu" to leave the menu.
- The three social chips stack in a column on wide screens and form a row on phones.
- Reduced motion stops the drift, the word loop, the tickers and the spinning star.
