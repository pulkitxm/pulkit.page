# Circuit Ledger

Circuit Ledger is a portfolio for Mara Vance, an invented developer based in Lisbon. The page is almost black, with cream and green accents and a live circuit board moving behind the content. It covers skills, projects, work history and a project offer.

## How it works

The background is a fixed 2D canvas with a 50px grid. Up to 40 runners travel along the grid lines, and each time one reaches a crossing it has a 16% chance to turn. A runner keeps a short history of its positions, and that history is drawn as a glowing line. The canvas is never fully cleared: each frame paints a 15% black layer on top, so old marks fade out.

Further down, a laptop drawn in CSS types out a code snippet. The script walks through lines, tokens and characters, with a small random delay per letter, and starts only when 40% of the screen area is visible.

## Details to look for

- Move the mouse to light up the grid cell under it.
- Hover the portrait: it straightens, gains colour and shows a name card.
- The skill bars fill when their card scrolls into view, and the nav underlines the current section.
- Reduced motion swaps the animation for a still grid and prints the code snippet at once.
