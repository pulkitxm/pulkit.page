# Hearthwell Homeware

For people who like slow shopping, Hearthwell is an imagined homeware store on warm paper tones. Ink text, serif headings and a marmalade orange accent carry the whole page. It moves from a wide hero slider to categories, products, a short editorial and a newsletter.

## How it works

One `makeSlider` function runs both sliders. It takes a set of slides and a delay, builds its own dot buttons with labels, and starts a timer: four seconds for the hero and five for the editorial text. Hovering pauses the timer, and choosing a dot restarts it so the next change never comes too soon.

The scrolling text strip is doubled by script, with a small star between phrases, then moved by half its width in a loop. Headings use `text-wrap: balance` to keep their lines even. The floating navigation tightens its padding after 40 pixels of scroll.

## Details to look for

- The active slider dot stretches into a short pill.
- Enter a bad email in the newsletter and the field turns orange and takes focus.
- A valid email swaps the form for a short message saying you are on the list.
- Sliders do not play on their own when reduced motion is on.
