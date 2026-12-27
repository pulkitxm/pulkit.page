# Harbour Hearth

Harbour Hearth is a fictional senior-living community, and this page speaks to families choosing care for a parent. Terracotta, cocoa brown and oat keep it warm. Rounded photo panels and tilted polaroid frames make it feel closer to a family album than a clinic.

## How it works

The stories slider is a normal scrolling row with `scroll-snap-type: x mandatory` and a hidden scrollbar, so touch swiping works without extra code. The arrow buttons read the card width and the gap from the computed styles, then call `scrollBy` with that distance.

Items fade in through an `IntersectionObserver`. Each one waits 60ms longer than the sibling before it, up to a limit of five steps. The stat counters accept a prefix as well as a number, which lets the carer ratio count up while its `1:` stays in place.

## Details to look for

- Thin wave lines drawn in SVG run behind the care section.
- Hover the moving strip of text and it pauses.
- The mobile menu slides in from the right, locks the page behind it and closes with Escape.
- Keyboard focus gets a clear outline, and reduced motion is respected.
