# Concrete Bazaar

Concrete Bazaar is a made-up Indian streetwear shop with a loud, brutalist storefront. Headlines are huge, tight and uppercase, set on concrete beige and near-black with one hot orange. It covers the whole shop front: offers, bestsellers, a festive drop, delivery checks and reviews.

## How it works

Products, reviews and marquee items live as arrays in the script. A small helper turns each HTML string into a node through a `template` element and appends it to the grid. The marquees repeat their content twice and slide by `translateX(-50%)`, so the loop has no visible jump.

The cart uses one delegated click listener on the document. It finds the pressed Quick Add button, bumps the badge count and swaps the label for 1.4 seconds. The pincode field strips anything that is not a digit while you type, then checks for exactly six digits.

## Details to look for

- Hover a product, or tab to its button, and Quick Add slides up over the image.
- Type letters in the pincode box: they vanish, and a short code gives a red message.
- On small screens the menu rises from the bottom as a full black sheet.
- The newsletter form thanks you in place, using an `aria-live` message.
