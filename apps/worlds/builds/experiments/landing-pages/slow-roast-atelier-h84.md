# Slow Roast Atelier

Flat blocks of rose, cream and lilac make up this page for Slow Roast Atelier, a fictional bakery and coffee roaster. Large plain type does most of the talking. It has a short menu with prices, a section on the slow process, two locations and an email sign-up.

## How it works

The page is built like a tiled wall with 10px gaps. The hero row uses a grid of `740fr 380fr 324fr`, so the title, the text with its button and the big number keep the same proportions at any desktop width. The CSS starts with a single column and adds the wider grids at 768px and 1024px.

Pictures sit slightly desaturated. On hover they regain full colour over one second while a slow scale runs for six seconds. The location tag on the hero picture uses `mix-blend-mode: difference`, so it stays readable on light and dark areas. Sections fade up through an `IntersectionObserver`.

## Details to look for

- Press Tab on load to reveal a Skip to menu link.
- Escape closes the mobile menu, and the script keeps `aria-expanded` in sync.
- Subscribe with an invalid email and the focus goes back to the field. A valid one shows a thank you note.
- Reduced motion turns off the section reveals and the picture zoom.
