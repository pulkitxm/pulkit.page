# Warp Checks Lab

Checks, stripes and soft edges bend across the full screen behind a set of glass panels. This lab lets you tune a warped pattern background and compare your version with its default settings.

## How it works

The background is the `Warp` shader from `@paper-design/shaders-react`, fixed behind the page. One `WarpConfig` object holds every setting. The nine sliders are generated from a `WARP_CONTROLS` array that lists a name and range for each value, so the panel has no hand-written slider code.

Four presets, called Moods, replace the whole object at once. A `sameConfig` function compares the current values with each preset. It decides which Mood is highlighted and whether the Reset button is active. The telemetry panel counts animation frames and only updates its text every ten frames.

## Details to look for

- Try the four Moods: Prism, Tide, Ember and Obsidian.
- Raise swirl and swirl iterations to fold the pattern into itself.
- In the props table, any value you changed from the default turns green.
- On very wide screens a side rail shows the current shape and swirl in vertical text.
