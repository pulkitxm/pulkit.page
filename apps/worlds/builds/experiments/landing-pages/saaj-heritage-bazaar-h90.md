# Saaj Heritage Bazaar

Saaj Heritage is a fictional brand that sells solid wood furniture made in Rajasthan. The storefront is white and cream with a burnt sienna accent and a large slanted hero. Below it you find five categories, eight bestsellers, customer quotes, the making process and a callback form.

## How it works

The product grid and the customer quotes are not in the HTML. The script keeps them as arrays of objects and builds the cards with template strings, so badges and crossed-out old prices only appear when an item has them. A small carousel in the hero card swaps its tag, title, text and picture every five seconds, with a short fade between slides.

The hero frame gets its slant from `clip-path: polygon()`. On narrow screens the cut runs along the bottom edge, and from 768px it moves to the right side. The product grid grows from one column to three and then four.

## Details to look for

- Hover a product to slide the View Product bar up from the bottom of the picture.
- Submit the callback form empty: the missing fields get a red border and a message says what to fill in.
- Hover the process steps to fill in their outlined numbers, which use `-webkit-text-stroke`.
- The header shrinks slightly after 50px of scrolling.
