# Monocrit Studio

Two giant words, "VISUAL" and "NOISE", fill the screen for Monocrit, a fictional art direction studio. One is solid black and the other is only an outline, on an off-white page with small registration marks in the corners. A picture card trails your cursor and flips through abstract images as you move.

## How it works

The script splits the headline into single characters. On every mouse move it measures the distance to each one, and any letter within 150px is pushed away from the pointer, harder the closer it is. A CSS transition brings it back.

The card eases 16 percent of the way to the pointer each frame, and the gap that remains sets its rotation and skew, so faster moves tilt it more. The script also adds up how far the mouse has travelled and swaps the image every 70 pixels. The header and footer use `mix-blend-mode: difference`, so they stay readable over anything beneath them.

## Details to look for

- Move slowly through the headline to push single letters aside.
- Hover a button and the card fades out, replaced by a ring with its own label.
- The dots in the footer show which of the six images is active, and the clock runs on your local time.
- On touch screens the card docks in the bottom right corner and changes image every 1.8 seconds.
