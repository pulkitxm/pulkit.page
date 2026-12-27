# Voltline Automation

Voltline is a made-up company that builds custom automation agents for business teams. Its landing page is light grey with thin borders, monospace labels and bright lime highlights. The main attraction is a set of slowly spinning cubes in the hero.

## How it works

The cubes are real 3D boxes made from HTML. Each one has six faces placed with `rotateX`, `rotateY` and `translateZ`, inside a parent using `transform-style: preserve-3d`. The whole rig turns once every 26 seconds. The two smaller cubes orbit the dark core by rotating, moving outwards, then rotating back so they keep their heading.

The Start Building button hides a 12 by 3 grid of tiny cells. On hover the script shuffles them and fades them in one by one with short timers, so the button fills with lime pixels in a random order. The stat numbers count up with `requestAnimationFrame` and a cubic ease-out when they scroll into view.

## Details to look for

- Hover Start Building to watch the pixels fill in, then leave to see them clear in a new order.
- The large call-to-action buttons show a small field of twinkling stars on hover.
- On phones the cubes shrink and switch to tighter orbits.
- Reduced motion stops the cubes and marquee, and shows the final stat values straight away.
