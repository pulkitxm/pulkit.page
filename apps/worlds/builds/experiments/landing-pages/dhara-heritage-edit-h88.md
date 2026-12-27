# Dhara Heritage Edit

Dhara is a fictional Indian fashion label, and this is its storefront for a festive collection. The page is quiet and roomy, with light type, wide-spaced capitals and flat blocks of rose, cream, mauve and deep green. Sections cover categories, new arrivals, payment options and a weaving story.

## How it works

The hero stacks three panels on top of each other. Every five seconds the script moves an `active` class to the next one, and a 1.5 second opacity transition does the crossfade. Below it sits a three-part grid with uneven columns, set as `740fr 380fr 324fr`.

The product grid is built from an array with `map` and `join`, so each card shares the same markup. Reveals come from an `IntersectionObserver` that fires once per section. Artwork is made of layered CSS gradients, slightly desaturated until hover in the category cards.

## Details to look for

- Hover a product and a Quick Add bar with the price slides up from the bottom edge.
- Category cards gain colour, zoom a little and show a second line of text on hover.
- The mobile menu slides in from the right, locks page scroll and closes with Escape.
- The Filter and Sort buttons are visual only, they do not change the grid.
