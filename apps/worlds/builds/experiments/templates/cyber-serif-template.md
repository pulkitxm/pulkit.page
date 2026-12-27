# Cyber Serif Template

Helix Compute is a fictional inference platform, and this is its landing page. Large light serif headlines meet a near-black background, emerald glows and small monospace labels. Glass panels in the hero show invented throughput, latency and uptime readings.

## How it works

Three blurred emerald shapes drift behind the content by animating `border-radius` and `transform` together. The hero panels each carry a `data-depth` value. A `mousemove` listener multiplies the pointer position by that depth, so the panels shift by different amounts and keep their own tilt.

Feature cards have two effects. The script writes the pointer position into `--mx` and `--my`, which place a radial glow under the cursor. A second pseudo-element draws a moving gradient border, using a mask with `mask-composite: exclude` to keep only the 1px edge. Numbers in the benchmark table count up with a cubic ease-out when they scroll into view.

## Details to look for

- Move the mouse over a feature card and the green glow follows it.
- Hover the logo to see the mark spin once.
- The nav turns to blurred glass after a short scroll.
- Below 900px the benchmark table drops its gain and check columns.
