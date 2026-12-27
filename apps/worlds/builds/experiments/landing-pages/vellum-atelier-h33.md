# Vellum Atelier

For VELLUM, an imaginary London hair studio, the name itself is the hero. Six huge letters dance for a moment and then settle above a wide picture. The rest is ink, paper and a touch of gold: a philosophy section, a price menu, three portfolio pieces and a booking panel.

## How it works

The script writes the title as one `span` per letter. Each letter runs two animations at once, one that brings it in and one that sways it up and down. After 2.8 seconds the script swaps the class so all letters come to rest.

Each row in the price menu holds a hidden preview picture. A `mousemove` handler measures how far the pointer is from the middle of the row, then shifts and tilts the preview by a fraction of that distance. The middle portfolio card sits 5rem lower than its neighbours, and a more specific selector keeps that offset after the reveal animation ends.

## Details to look for

- Slide the mouse along a menu row and the preview follows and leans with you.
- Hover a portfolio card to zoom the picture and show its name.
- Below 1024px the floating previews are hidden, and below 760px the portfolio stacks evenly.
- Reduced motion skips the dance and shows the title at rest.
