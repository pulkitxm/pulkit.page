# Swiss Design System

SCHRIFT is a fictional design system in the Swiss International Style. The page is black, white and one bright red, with huge uppercase Inter, thick rules and square corners. It works as its own manual, covering tokens, type, components, method and questions.

## How it works

Structure comes from borders instead of shadows. Grids draw only their top and left edges, and each cell draws its right and bottom edge, so neighbouring lines never double up. Section titles stay `sticky` in a narrow left column on wide screens while the content scrolls past.

The hero artwork is a few positioned elements: a black square, a red circle, a ring, a bar and a plus sign made from two pseudo-elements. Grid, dot and diagonal textures are CSS gradients. Most hover changes finish in 200ms. The FAQ sets `max-height` from the measured height of each answer and measures again on resize.

## Details to look for

- Hover a navigation link: the label slides up and a red copy, read from `data-text`, replaces it.
- Hover a stat to turn it red, enlarge the number and rotate its icon.
- An open FAQ row fills with red, and several rows can be open together.
- Escape closes the mobile menu, and reduced motion stops the marquee and the count-up.
