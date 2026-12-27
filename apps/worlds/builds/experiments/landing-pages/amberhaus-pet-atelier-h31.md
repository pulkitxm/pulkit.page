# Amberhaus Pet Atelier

Amberhaus is a fictional pet boutique with grooming, boarding and a small shop. Its page is dressed in amber and cream, with rounded cards, floating pill buttons and abstract pictures in place of photos. The middle of the page tells the brand's invented history as a sideways story.

## How it works

That story is a `300vh` container with a sticky, full-height frame inside. As you scroll, the script works out how far through the container you are, from 0 to 1, and moves a wide flex track left by that share of its extra width. Vertical scrolling becomes horizontal travel through four chapters.

The hero has two picture sliders that crossfade every five seconds, with the second starting 1.5 seconds after the first. The testimonial wall is filled from an array: cards are split into columns, doubled, then scrolled up or down by half their height for an endless loop. A CSS mask fades the top and bottom.

## Details to look for

- Scroll slowly through the story section to move between the chapters.
- Hover a testimonial column to pause it while the others keep moving.
- "Book a visit" slides a full-screen panel up, and Escape closes it.
- The menu opens as a card in the bottom left corner and closes when you click outside it.
