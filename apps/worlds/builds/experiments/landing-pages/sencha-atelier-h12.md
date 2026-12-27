# Sencha Atelier

This page is for Sencha Atelier, a made-up matcha tea house. It feels quiet and earthy: warm paper, dark pine green, a little saffron and a very large serif title. Visitors can read how the tea is made, look through the menu and see a small gallery.

## How it works

The row under the hero is a four-column grid with uneven widths, `1fr 1.25fr 1.5fr 1.25fr`. Its cards only have rounded top corners, so they look like they stand on the line below. Each card carries a `data-delay`, and the script waits that long before it reveals the card, which makes them rise one after another.

The menu is a list of grid rows with a marker, name, note and price. The gallery uses six columns with fixed row heights, and its figures span different numbers of columns and rows. The word strip fades out at both ends with a gradient `mask-image`.

## Details to look for

- Hover a menu row: it shifts right and a small saffron marker slides in.
- The numbers in the green band count up once when you reach them.
- The header is clear at the top, then gains a blurred paper background after 50px of scrolling.
- With reduced motion on, the word strip stops and the counters show their final values.
