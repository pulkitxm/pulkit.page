# Electric Volt Folio

Loud on purpose, this is the portfolio of Nova Reyes, a fictional motion designer in Berlin. It uses acid colours, thick black borders, hard offset shadows and a visible grid behind the content. The sections cover a profile, project cards, a large quote and contact links.

## How it works

Most of the style comes from a few plain CSS tools. The background grid is two linear gradients repeated every 100px. Shadows have no blur, so buttons look like raised blocks, and on hover each button moves by the same 4px as its shadow, which makes it look pressed in. The scrollbar is styled to match, down to the thick border on its thumb.

A small script handles the rest. It adds a solid nav background after 50px of scroll, reveals sections with an `IntersectionObserver`, and counts the sample stats up with a cubic ease-out. Reveal timing is staggered through a `--d` custom property set in the HTML.

## Details to look for

- Hover the photo card in the hero to straighten it and bring its colour back.
- Pause the text marquee by hovering it.
- Below 900px a Menu button opens a full-screen overlay, updates `aria-expanded` and locks page scroll.
- Reduced motion stops the marquee and the pulsing circle, and shows the counters at their final values.
