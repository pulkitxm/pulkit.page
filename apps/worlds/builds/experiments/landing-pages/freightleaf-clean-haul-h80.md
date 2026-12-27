# Freightleaf Clean Haul

Picture a freight company that runs only electric trucks. FreightLeaf is that fictional firm, and this page pitches it to supply chain teams. Bright lime sits on dark grey and white, with large headlines, a floating case study card and a band of sample statistics.

## How it works

Motion is set up through attributes. Any element with `data-reveal` starts offset up, left or right depending on its value, and an `IntersectionObserver` adds a class to bring it home. Inline `transition-delay` values stagger neighbours.

The metrics work the same way. Each number carries `data-count`, `data-suffix` and `data-decimals`, and one function eases it from zero over 1.6 seconds. Quotes come from an array that is rendered twice into the ticker, so a move of minus 50% loops cleanly. The hero backdrop slowly scales down from 1.12, while the case study card bobs on its own loop.

## Details to look for

- Hover the testimonials to pause the ticker and read one.
- The mobile menu drops from the top over a blurred backdrop: tap outside or press Escape to close it.
- The menu button updates both `aria-expanded` and its label when it opens.
- With reduced motion on, numbers appear at their final value and all loops stop.
