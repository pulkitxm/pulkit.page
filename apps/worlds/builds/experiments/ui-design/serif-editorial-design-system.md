# Serif Editorial Design System

Roman & Quill is an imagined private publishing house for people who like to read slowly. Its page is ivory and dark ink with one gold accent, set in Playfair Display with small monospaced labels. Drawn book plates take the place of photographs.

## How it works

The plates are React components that return inline SVG: shelved books, a quill and inkwell, a sealed letter and a large "Aa" type specimen. They share two or three ink and gold values, and thin rotated lines give the hatching. Portraits and journal art take a `seed` number, so one component can draw several versions.

Small labels sit between hairline rules that grow outwards with a `scaleX` animation. The gold drop cap uses `::first-letter`. Two very soft gold glows and an SVG noise texture stay fixed over the page. The featured membership card layers a 6% gold tint on white.

## Details to look for

- Hover the wordmark in the header and the gold ampersand tilts.
- Text links draw their underline from left to right.
- FAQ answers slide open by animating `grid-template-rows`, with one open at a time.
- On small screens the menu slides in from the right with numbered links.
