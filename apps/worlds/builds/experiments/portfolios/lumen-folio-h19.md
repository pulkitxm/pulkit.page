# Lumen Folio

Noa Wilde, a fictional independent designer, introduces their work on this warm one-page portfolio. The page uses off-white paper, dark ink and a serif display face, with small touches of clay, sage, blue and plum. A pill-shaped nav floats at the top while projects, jobs and services scroll below.

## How it works

The project rail is a horizontal flex row with `scroll-snap-type: x mandatory`. The script adds mouse dragging on top. On `pointerdown` it stores the start position and calls `setPointerCapture`, then it moves `scrollLeft` by the distance dragged. A `drag` class turns snapping off during the move, and clicks are cancelled if the pointer moved more than 6px.

The last word of the hero types and deletes itself with `setTimeout`, cycling through Designer, Maker, Thinker and Builder. Typing runs at 105ms per letter and deleting at 55ms. An `IntersectionObserver` fades sections in as they arrive.

## Details to look for

- Drag the project cards with a mouse, then let go and watch them snap into place.
- Hover the two tilted polaroids: they straighten up and gain colour.
- Submit the contact form to see a short "Sending…" state and a success line. It sends nothing.
- With reduced motion on, the hero word stays still and all sections show at once.
