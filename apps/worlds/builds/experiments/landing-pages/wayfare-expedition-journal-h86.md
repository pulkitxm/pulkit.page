# Wayfare Expedition Journal

This is the home page of Wayfare, a fictional company that runs small-group expeditions. It reads like a travel journal, with paper tones, clay and ochre accents, big serif headings and small corner marks around the pictures. You can filter sample routes, meet the invented guides and read a few made-up traveller quotes.

## How it works

The eight routes live in a JavaScript array, and the script turns them into cards with a template string. Clicking a terrain chip fades and shrinks every card, waits 220ms, sets `display: none` on the ones that don't match, then fades the rest back in.

The hero background moves at 18% of the scroll distance, with updates limited to one per animation frame. The guides sit in a scroll-snap row, and the arrow buttons call `scrollBy` with a distance based on its width. A fixed SVG `feTurbulence` layer puts a faint paper grain over the whole page. The trip finder in the hero is a visual form only, so it does not submit.

## Details to look for

- Try the Mountains, Coast, Desert and Polar chips above the route grid.
- The quotes change every six seconds, and clicking a dot restarts that timer.
- The nav starts clear over the hero, then gains a blurred paper background after 40px of scroll.
- With reduced motion on, filters switch instantly and the quotes stop rotating by themselves.
