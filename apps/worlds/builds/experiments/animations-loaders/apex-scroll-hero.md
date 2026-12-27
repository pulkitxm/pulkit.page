# Apex Scroll Hero

Scrolling is the playhead here. The opening screen of this light study stays pinned while a warm gradient scene turns and grows, and a big italic headline gives way to a closing line. Below it sit four short chapters, a marquee and a small spec grid, all in dark brown, cream and orange.

## How it works

The hero is a `460vh` section with a sticky, full-height frame inside. A scroll listener turns the page position into a value from 0 to 1. A `requestAnimationFrame` loop then moves the current value 14 percent of the way towards that target each frame, so the motion trails the scroll slightly.

The result is written to a `--progress` custom property. CSS `calc()` uses it to move and scale a ringed circle, and to rotate a layer of light streaks made with `repeating-linear-gradient`. The same loop fades the intro, reveals the outro and updates the counter, the phase number and the side rail through refs, without React state.

## Details to look for

- Scroll back up and the whole sequence plays in reverse.
- The counter in the corner climbs faster at the start than at the end, because it follows a curve.
- A faint film grain made from an inline SVG noise filter covers the page.
- With reduced motion on, the scene skips the smoothing and the marquee and entrance animations stop.
