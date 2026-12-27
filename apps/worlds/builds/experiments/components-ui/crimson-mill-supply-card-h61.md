# Crimson Mill Supply Card

Crimson Mill is a fictional flour and spice mill, and this is its digital visiting card. Contact buttons, a small product grid, an address and opening hours sit in one narrow column of rounded cards. Cream, crimson and gold give it the feel of printed packaging.

## How it works

The layout is a flex column capped at `34rem`, with CSS grid for the contact tiles and the products. From 768px the column widens to `60rem`, the products go from two columns to four, and the address card turns into a row. The product pictures are not photos: they are stacked radial, repeating and linear gradients, varied with `hue-rotate`.

A ticker across the top card holds its text twice and slides by half its width, so the loop has no visible jump. A small script uses an `IntersectionObserver` to fade each card in once, with a delay read from its `data-delay` attribute.

## Details to look for

- Hover over the ticker to pause it.
- Contact tiles lift on hover and shrink slightly when pressed.
- A pulsing green dot marks the address card.
- Reduced motion stops the ticker and the pulse, and shows every card straight away.
