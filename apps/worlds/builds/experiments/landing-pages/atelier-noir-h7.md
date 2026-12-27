# Atelier Noir

Quiet and slow, this storefront is for Maison Éclisse, a made-up Paris fashion house. A full-screen campaign image opens the page, followed by two large split panels, a grid of selected pieces and a journal. Bone paper, near-black ink and a rust accent give it the look of a printed lookbook.

## How it works

Each split panel is a two-column CSS grid, and the second one swaps sides with the `order` property. On phones the order resets, so the picture always comes before its text. Pictures sit in frames with hidden overflow and grow slightly on hover.

The menu and search are full-screen dialogs that share two small functions. Opening one stores the element that had focus and locks page scroll. Closing it puts focus back where it was. The script adds a `js` class to the page before hiding anything, so all content stays visible if JavaScript does not run.

## Details to look for

- Open search and the cursor lands in the field, then press Escape to close it.
- A ring of text turns slowly around a small disc in the corner of the hero.
- The header changes from clear to paper-coloured after 40 pixels of scroll.
- The grid shows six pieces on wide screens and three below 1024px, and reduced motion cuts the animations.
