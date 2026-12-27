# Sentinel Meridian

Dressed up like a classified file, this page belongs to Sentinel Meridian, a fictional intelligence and strategy firm. It uses near-black panels, thin lines, small monospace labels and amber highlights. The copy walks through a mandate, three capabilities, a three-step method and a contact section.

## How it works

The hero stacks several layers: a picture that slowly zooms out, a dark gradient veil and a blueprint grid made from two linear gradients and faded with a radial mask. A fixed film grain covers the whole page. It is an inline SVG `feTurbulence` filter used as a background image.

The headline sits in lines with hidden overflow, and each line slides up from below. The ticker is built in JavaScript from a short list of messages. The script writes the list twice, so a move of minus 50% loops cleanly. Groups marked `stagger` get a delay per child when they scroll into view.

## Details to look for

- The clock in the top strip is real and shows the current UTC time, updated every second.
- Look for the redacted entries in the ticker: solid block characters in amber.
- On small screens the two-line menu button turns into a cross and opens a drawer.
- With reduced motion on, the ticker stands still and the statistics skip the count.
