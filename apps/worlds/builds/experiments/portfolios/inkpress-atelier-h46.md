# Inkpress Atelier

Margot Ellery is an invented graphic designer, and her portfolio looks like a risograph zine printed on cream paper. It has registration colour bars, a barcode, a spinning badge, stickers and blocks of red, green, blue and marigold. Inside are events, a service price list and a set of sample works.

## How it works

The print texture is done with dots: small radial gradients repeat every few pixels and sit over the page with `mix-blend-mode: multiply`. The same blend mode lets the coloured strips overlap the poster like layers of ink.

The torn paper edge under the events section is a single element cut by a long zigzag `clip-path` polygon. The services tab gets its sawtooth side from two diagonal gradients, and `writing-mode: vertical-rl` turns its title sideways on wider screens. JavaScript does very little: it reveals sections on scroll and switches which language label is highlighted.

## Details to look for

- Hover the BOLD poster: it straightens, its colour strips level out and the letters grow.
- Every work card has its own hover, such as a rotating star, a stretching corner tag or a price sliding in.
- The EN / HI switch changes the highlighted label only, the text stays in English.
- Links get a clear focus outline, and reduced motion stops the spinning, bouncing and marquee.
