# Astral Veil

Small stars and a violet glow sit behind the headline "One platform that sees the whole sky". This is a product page for Novela, an invented work platform that puts tasks, files, chat and people in one place. Dark glass cards, thin borders and italic serif accents carry the space theme down the page.

## How it works

The star field is one element with ten small radial gradients as its background, and a slow keyframe loop changes its opacity. A faint line grid lies on top, faded out with a radial CSS mask. The glows are large circles with a 120px blur.

The product screens are not images. Task rows, file tiles, chat bubbles and a dashed schedule timeline are all built from HTML and CSS. The script creates the row of app name capsules from an array and gives each one its own colours, delay and duration, so they float out of step. It also brings the hero lines in one after another, 110 milliseconds apart.

## Details to look for

- Hover the portrait card and its abstract picture goes from greyscale to colour.
- On screens 1280px and wider, two small floating cards appear beside the hero.
- The nav turns into blurred dark glass after 24 pixels of scroll, and into a burger menu below 880px.
- Reduced motion stops the floating and twinkling and shows every section straight away.
