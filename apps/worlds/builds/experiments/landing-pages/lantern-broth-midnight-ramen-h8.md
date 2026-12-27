# Lantern Broth Midnight Ramen

Late-night noodle fans get a page laid out like a bento box. Lantern Broth is a fictional midnight ramen bar, and its menu, story and reviews sit in rounded tiles of beige, terracotta, mustard and teal. The gaps between tiles stay the same all the way down.

## How it works

Steam rises over the hero picture without any image files. Three blurred spans, each filled with a radial gradient, drift upward on a five second loop. They start 1.4 seconds apart, so the steam looks uneven.

Reviews come from an array of six. The script draws three per page, or one when the window is under 760 pixels wide, and the arrows use a remainder to wrap from the last page to the first. Resizing the window redraws them after a 150ms pause. Reveal delays are set in the markup with `data-delay` and matched by CSS attribute selectors.

## Details to look for

- Hover an action tile in the hero and its tilted picture straightens and grows.
- The header stays pinned to the top while you scroll.
- On narrower screens the hero picture moves above the text.
- Reduced motion turns off the steam and the reveals.
