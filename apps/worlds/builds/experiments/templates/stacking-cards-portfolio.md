# Stacking Cards Portfolio

Five project cards pile up like a deck as you scroll through this portfolio template. It is written for an unnamed product designer under the fictional label "Folio.", with calm cream paper, dark muted cards and a terracotta accent. Every project on the cards is invented.

## How it works

Each card is `position: sticky`, and the script gives every card a slightly lower `top` value than the one before. That leaves a thin strip of each older card showing at the top of the stack.

On scroll, one `requestAnimationFrame` callback measures how close the next card is to its resting place and turns that into a progress value with a cubic ease-out. The card underneath scales down by up to 6%, loses some brightness and gets a dark cover, so it seems to sink back. The step between cards is a CSS variable, `--stack-step`, which gets smaller below 960px.

## Details to look for

- Scroll slowly through the deck and watch each card shrink as the next one covers it.
- Every card has its own CSS artwork: breathing circles, a type sample, a chart, magazine covers and a pulsing grid.
- The pulsing grid uses 36 cells with random delays, so it is different on each load.
- With reduced motion on, the cards still stack but do not scale or dim.
