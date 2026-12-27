# Ink Vermilion Personal Brand

Marlowe Vane, a made-up marketing consultant, gets a personal site here that reads like a marked-up magazine page. Cream paper, strong red and small gold dots set the mood. Plain sans type mixes with italic serif words.

## How it works

The hand-drawn marks are inline SVG paths: an underline, a star and a few scribbled arrows. The red strip across the page is tilted by one degree and scaled up slightly, so its ends never show at the edges. It pauses on hover.

A single `wireForm` function handles both forms. It disables the button, shows "Sending…", then changes to a thank-you label after 700ms. The inputs clear and the button resets a moment later. Nothing is sent anywhere. Scroll reveals are staggered in groups of four, 80ms apart.

## Details to look for

- Speaking and journal pictures stay grey until you hover them.
- The tilted newsletter picture straightens under the pointer.
- Sending the hero form also reveals a short thank-you note.
- Reduced motion stops the red strip and the floating dot.
