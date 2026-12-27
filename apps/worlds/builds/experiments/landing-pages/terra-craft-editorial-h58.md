# Terra Craft Editorial

A fictional furniture maker called Terra Studio gets a slow, magazine-like storefront here. It mixes serif headlines, small monospace labels and tones of oak, beige and terracotta. The page shows six pieces with prices, the workshop's principles and a sign-up for visits.

## How it works

The hero has a dark panel with three overlapping picture cards. Each card has a `data-depth` number. The script reads the mouse position inside the panel and the panel's position on screen, then moves every card by an amount based on its depth. Updates go through one `requestAnimationFrame` call, and a one second CSS transition smooths them, so the cards drift behind the pointer.

Collection frames switch between beige and oak with `:nth-child(3n + 2)`. Counters ease out over 1.5 seconds, and the material strip duplicates its own content so it can loop.

## Details to look for

- Move the mouse over the hero panel and watch the front card travel further than the other two.
- Hover the material strip to pause it.
- Join the list with an email and the form is replaced by a short thank you message.
- On phones the panel keeps only one card. With reduced motion on, the parallax is off.
