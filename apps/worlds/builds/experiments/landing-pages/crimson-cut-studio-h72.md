# Crimson Cut Studio

Short-form video creators are the audience for Crimson Cut, a fictional editing studio. The page sells edits, plans and past work with big headlines on a pale paper background, broken up by near-black sections. Crimson does most of the shouting, with jade and yellow as small accents.

## How it works

Layout is mostly CSS grid that starts as one column and opens up at 720px. The hero cards use a `9 / 16` aspect ratio to match vertical video, and the middle one is pushed up with a transform. They sit in greyscale until you hover them.

The FAQ is a one-at-a-time accordion. The script closes every item, then sets `max-height` on the chosen answer to its `scrollHeight` so CSS can animate it open. The testimonial track is written once in the HTML. JavaScript doubles it for the loop, and a `mask-image` gradient fades both ends.

## Details to look for

- Hover the vertical video cards to bring their colour back.
- Each service card has its own corner shape, and each shape moves in a different way on hover.
- Open an FAQ item and its plus icon turns into a cross while `aria-expanded` updates.
- With reduced motion on, the testimonials are not doubled and nothing loops.
