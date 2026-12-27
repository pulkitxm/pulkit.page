# Maximalism Dopamine System

DOPAMINE is a showcase page for a made-up design system where more is always more. Five clashing colours, tilted cards, floating emoji and huge background words fill a near-black page. The sections cover features, colour tokens, pricing, a component playground and questions.

## How it works

Depth comes from hard offset shadows stacked in different colours, such as 8px of one and 16px of another, with a blurred glow on some panels. Headlines do the same with layered `text-shadow`. Backgrounds mix dots, stripes, checks and radial gradients at low opacity, so patterns sit on top of patterns.

Hover states use a `cubic-bezier` curve that overshoots, which gives cards and links their bounce. A little plain JavaScript handles the rest. It copies the marquee text once for a clean loop, staggers reveals by 70ms and counts the stats up from `data-count` values.

## Details to look for

- Hover any card or swatch: it lifts, tilts and its coloured shadow grows.
- The FAQ answers to the Up, Down, Home and End keys.
- On small screens, Escape closes the full-screen menu and returns focus to the menu button.
- Reduced motion shows all content at once and skips the number counting.
