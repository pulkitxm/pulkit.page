# Vellum Apothecary Archive

The fictional wellness retreat Vellum & Verdigris presents itself as an old archive. Pages the colour of parchment, sepia pictures, catalogue codes and typewriter labels set the tone. It describes three rituals, a stone house in the Highlands and a form to request an invitation.

## How it works

When the page opens, a cream overlay covers the hero picture and shrinks away with `scaleY`, while the picture settles from 1.15 to its normal size. The paper texture is an SVG `feTurbulence` noise tile, fixed over the page and blended with `multiply`. A `sepia()` filter ages the ritual pictures.

Mouse users get a ring that follows the pointer. On every frame the script moves the ring 20% of the remaining distance, so it trails behind and catches up. It grows over links, fields and ritual cards. The script only starts it for a fine pointer and when reduced motion is off.

## Details to look for

- Move over a link or a ritual card and watch the ring expand.
- Open the mobile menu and the first link gets focus. Escape closes it.
- Hover a ritual: its title turns italic and the picture zooms slightly.
- Reduced motion removes the opening curtain, the staggered intro and the pointer ring.
