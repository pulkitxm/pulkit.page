# Almond Hours

Calm and roomy, this page is for Almond Hours, an invented group of senior living communities. It moves from a strip of abstract pictures to care programmes, common questions and a consultation prompt. Cream, almond and near-black tones, rounded cards and thin outlines give it the tone of a hotel brochure.

## How it works

The programmes section is three cards in a row where only one is active. Hovering a card moves the `active` class, and CSS transitions its width from 280 to 620 pixels while its pictures appear. Below 1024px the same cards stack, open with a tap and change height instead.

The nav has one shared mega menu. Its text and links live in a JavaScript object, and the script swaps them in depending on which item you hover. Near the footer, a huge pale wordmark has a dark copy on top, hidden by a radial CSS mask. The script moves the mask centre through `--x` and `--y` as the pointer travels.

## Details to look for

- Drag the pointer over the big wordmark to light it up, then leave and return for a new colour.
- Nav items and menu rows flip to a dark copy of themselves on hover.
- Only one question stays open at a time, and the plus turns into a minus.
- The newsletter button shows a short sample confirmation, then resets the form.
