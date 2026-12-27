# Fernhollow Pet Wellness

Fernhollow is an invented pet clinic, spa and shop rolled into one calm page. It is aimed at owners who want gentle grooming and vet care in the same place. The design uses cream, forest green and clay, with big rounded panels and a serif logo and headings.

## How it works

Button labels sit in a one-cell inline grid with hidden overflow. Two copies of the text share the cell, and hover slides one out as the other comes in. Number stats count up over 1.2 seconds with a cubic ease-out, driven by `requestAnimationFrame` and started by an observer when they are 60% visible.

The nav tracks your place by comparing `offsetTop` of each section with the scroll position. The FAQ sets `max-height` from `scrollHeight`, and measures the open answer again when the window resizes. Marquee edges fade through a CSS mask.

## Details to look for

- Hover Book a Visit in the header: the label rolls over to a different phrase.
- Hover the three care steps to bring their greyscale images into colour.
- Submit the newsletter with a bad address and focus goes back to the field.
- Escape closes the mobile menu, and reduced motion skips straight to the final numbers.
