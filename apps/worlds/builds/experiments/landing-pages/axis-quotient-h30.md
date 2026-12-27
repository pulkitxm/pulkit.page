# Axis Quotient

Axis Quotient is a fictional strategy consultancy in London that sells decisions backed by numbers. Its page mixes ink black, ivory paper and one strong cobalt blue, with small monospace labels like a trading desk. The word "QUOTIENT" fills the bottom of the dark hero, and all the figures are sample data.

## How it works

The hero background is a canvas. Up to 70 slow dots bounce around inside it, and any two dots closer than 120 pixels get a thin line between them. The line fades as they move apart.

The charts are SVG shapes written by the script. The hero card draws a random line, then swaps in a new line and a new metric every 3.8 seconds. The two case study charts use a small seeded number generator, so they look the same on every visit. The clock in the header formats London time with `Intl.DateTimeFormat` and updates each second.

## Details to look for

- Flip the switch on a pricing card to change its price, such as monthly to quarterly.
- Hover "Start A Mandate" and a blue circle with an icon grows over the text.
- Escape or a click outside closes the Solutions menu.
- Reduced motion leaves out the dot canvas, stops the metric swaps and shows final figures at once.
