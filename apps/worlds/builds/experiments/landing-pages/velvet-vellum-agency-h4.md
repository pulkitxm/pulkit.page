# Velvet Vellum Agency

Deep maroon panels on warm paper define this page for Velvet Vellum, a fictional marketing agency. It covers services, selected work, a three-step method and client quotes. The footer closes with the word VELLUM lying on a grid floor that fades into the distance.

## How it works

The footer scene is plain CSS 3D. Two linear gradients draw the grid lines, `rotateX(62deg)` lays the floor flat and a gradient mask fades it out. The word uses an outlined text stroke with a similar tilt.

The quotes come from a small array. The script fades the block out, swaps the text, picture and active dot after 450ms, then fades it back in. A timer moves on every five seconds, and clicking a dot restarts the timer so your choice stays for its full turn. The work section is a three-column grid with fixed outer columns around a flexible main picture.

## Details to look for

- Scroll to the very bottom to see the perspective floor.
- Use the dots under the quote to switch between three testimonials. Each has its own `aria-label`.
- Hover the main case study to remove its slight greyscale and zoom in.
- Pill buttons nudge their arrow to the right with a springy easing curve.
