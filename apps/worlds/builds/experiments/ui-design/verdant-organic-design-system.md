# Verdant Organic Design System

Verdant is a made-up tea company that sells foraged herbal blends. The page feels like a paper packet of tea, with cream, moss green and clay colours, soft Fraunces headings and hardly a straight edge. It has a featured tin, a four-step process, plans and a journal.

## How it works

The soft background shapes are blurred elements with eight-value `border-radius` settings. One keyframe slowly changes the radii while another moves the shape. These run on separate nested elements, because two `animation` rules on one element would overwrite each other. The tea cup picture uses the same changing outline.

The plants, jar and tin are inline SVG built from small helpers. `Bloom` places petals around a circle with sine and cosine, and `Sprig` puts leaves along a stem. Framer Motion brings sections in with a short rise and a blur that clears.

## Details to look for

- Hover a testimonial and the card leans the other way, like a note picked up from a table.
- Hover the tin card and its slight tilt straightens out.
- The FAQ uses native `details` elements, so it works from the keyboard without extra script.
- With reduced motion, content appears at once and the swaying hero drawing stays still.
