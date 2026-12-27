# Meridian Drafthouse

This portfolio belongs to Marlowe Fenn, an invented architect in Portland. It looks like a drawing sheet: ecru paper, thin ink borders, a faint blueprint grid and bright yellow highlights. Projects, focus areas and a four-step approach sit inside ruled boxes.

## How it works

The blueprint grid is two linear gradients repeated every 40px at low opacity. Each headline line sits in an `overflow: hidden` mask and rises from `translateY(110%)` once the body gets a `loaded` class. A `--d` variable staggers the lines.

Images start covered by a paper-coloured overlay. An `IntersectionObserver` waits until 15% of the image is visible, then the overlay shrinks with `scaleX` so the picture appears to be uncovered. The hero image is cut at an angle with `clip-path: polygon()`. Counters use `requestAnimationFrame` with a cubic ease-out over 1.3 seconds.

## Details to look for

- Hover the focus cards: they lift onto a hard 8px shadow and the icon chip tilts.
- The Explore Work button fills with yellow from the left.
- "My Approach" runs vertically beside the steps, set with `writing-mode: vertical-rl`.
- Reduced motion removes the image covers and shows the final counter values.
