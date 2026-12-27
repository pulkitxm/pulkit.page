# Monogram Terminal

Section labels on this page read like shell commands, such as `cd projects/` and `cat skills.json`. It is a black and white portfolio for Ren Okada, a fictional full-stack and systems developer. Monospace labels, film grain and a small terminal card set the mood.

## How it works

The grain is an SVG `feTurbulence` texture in a fixed layer, moved in jumps with a `steps(6)` animation. Scanlines come from a repeating gradient over the top.

The featured projects are stacked in one place, and the `active` class crossfades them with opacity. The index wraps with a modulo, so next and previous never run out. A timer moves on every 5 seconds and restarts when you use the arrows or dots. The article pager swaps between two pages of cards. It removes the animation class, reads `offsetWidth` to force a reflow, and adds the class back so the fade plays again.

## Details to look for

- Hover the featured slider to pause it, and move away to start it again.
- The portrait goes from greyscale to colour on hover.
- On small screens the menu slides in, locks the page scroll and closes with Escape.
- The slider does not advance by itself when reduced motion is on.
