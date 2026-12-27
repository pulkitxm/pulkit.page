# Riso Rebel Fest

Loud flat colour carries this page for Riso Rebel Fest, a fictional three-day design festival in Berlin. Green, purple, orange and black cards sit on a pale grey background, with floating white pills for the header. It covers what to expect, the speakers, the agenda and three ticket tiers.

## How it works

Most of the work here is CSS. The layout starts as one column, and `min-width` media queries add columns as space allows. Each feature card has its own small animated motif: a grid of pulsing dots, SVG ellipses that spin at different speeds, or drifting circles. The underline below the word Chaos is a pseudo-element that grows from the left with `scaleX`.

The header is a sticky row of separate pills. The row itself has `pointer-events: none`, so clicks in the gaps reach the page. A small script adds a deeper shadow after 40px of scrolling, toggles the mobile menu and reveals sections through an `IntersectionObserver`.

## Details to look for

- Hover a speaker to bring the picture from greyscale to colour and slide in their role.
- The last speaker slot is an orange call for papers card with a tilted frame.
- Focus outlines are styled for keyboard users, and the menu button updates `aria-expanded`.
- With reduced motion on, sections are visible from the start and do not slide in.
