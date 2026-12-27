# Ochre Stone Studio

Ochre & Stone is a made-up interior design studio, and this is its portfolio page. It uses warm paper tones, dark ink and a burnt orange accent, with serif headlines. The parts that stand out are a slanted hero picture with an overlapping card and a fan of tilted process cards.

## How it works

The five process cards are absolutely positioned in the middle of a stage. Each one carries its own resting place in a `--rest` custom property and its hover place in `--rest-hover`. When the stage scrolls into view, the script adds a `dropped` class to the cards 150ms apart, so they fall in one by one and land as a messy fan.

The hero uses `clip-path: polygon()` for its slanted edge. The card on top cycles through three messages every five seconds, fading the text and picture out before swapping them. Selected work sits in a four-column grid with fixed row heights, where some tiles span two columns, two rows or both.

## Details to look for

- Hover a process card to straighten it, lift it and reveal its description and button.
- Point at the nav links: the label slides up and a dark copy slides in behind it.
- The small glyphs on the process cards are pure CSS: a spinning star, moving bars and a pulsing ring.
- With reduced motion on, the hero card stops cycling and sections appear without the slide.
