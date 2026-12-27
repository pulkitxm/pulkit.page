# Crimson Press Kit

Imagine a designer's press kit printed, spiral bound and laid on a dark desk, with a crimson cover. This portfolio for the fictional brand designer Mara Vance follows that idea, with each section built as a separate page. Heavy type, black and white figures and hot red accents give it a magazine feel.

## How it works

The spiral binding is a small SVG drawing of one black loop. The script stores it as a data URL in a `--coil` custom property, and the strips between pages repeat it along the x axis. The paper grain is made in a similar way: random grey pixels are drawn to a 140px canvas, exported with `toDataURL` and tiled through `--noise` using blend modes.

The cover collage is filled by a loop that adds 14 numbered figures to a grid, four columns on small screens and seven on larger ones. Each page fades and slides up once, when an `IntersectionObserver` sees 12% of it.

## Details to look for

- Hover a row in the contents list: the title shifts right and a subtitle appears. Click it to scroll there.
- Figures and project pictures go from greyscale to colour on hover.
- After 600px of scrolling, a round button appears that takes you back to the contents.
- The question form checks the name and email, and replies in a status line without sending anything.
