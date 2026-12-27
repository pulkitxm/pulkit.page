# Sticky Content Switch

One side of the page stays still while the other side moves. This scroll study, titled "Studio Index", pins a large heading on the left and lets six tall picture frames pass on the right. The text changes to match whichever frame is in the middle of the screen.

## How it works

The left column is `position: sticky` and full height, with all six text blocks stacked in the same spot. An `IntersectionObserver` uses a root margin of `-50% 0px -50% 0px`, which shrinks its watch area to a single line across the centre of the screen. When a frame crosses that line, `setActive` toggles an `is-active` class on the matching text, frame and tick mark.

The number, label, title, text and tags then rise in with slightly different delays. A thin rail at the left edge fills with `scaleY` to show progress. The panels, text and ticks are all built from one `DATA` array.

## Details to look for

- The frame in the centre gains full colour while the others stay muted.
- Frames scale up slightly as they move away from the middle.
- Hero letters rise one by one from behind a mask when the page loads.
- Below 900px the pinned column and progress rail are dropped for a single column.
