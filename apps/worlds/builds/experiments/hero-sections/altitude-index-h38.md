# Altitude Index

This hero belongs to a fictional outfitter that guides small groups up very high mountains. A huge "ALTITUDE" headline shares a grid with abstract picture tiles, a short intro and a contact box. Warm grey paper, near-black type and one orange accent make it look like a page from a field atlas.

## How it works

The layout is a four-column CSS grid with fixed row heights set by a `--row` variable. The headline spans three columns, the intro spans two, and the tiles fill what is left. The picture tiles are built from layered CSS gradients. Each cell carries its own `--d` delay, so when an `IntersectionObserver` adds the `in` class the grid fills in one piece at a time.

The menu is a dark panel that starts below the screen and slides up when the `is-open` class lands on the app wrapper. Its links then rise in turn. Along the bottom, two copies of the ticker text scroll left and fade at the edges with a CSS mask.

## Details to look for

- Hover over a tile to zoom it and bring up its caption.
- Open the menu to see the two bars turn into a cross, and press Escape to close it.
- The ticker with coordinates and sample expedition notes pauses on hover.
- The grid drops to two columns below 1024px and one column below 640px, and reduced motion turns every animation off.
