# Helix Vault

A glowing green light bar sits behind a dark trading dashboard in this hero for Helix Vault, a made-up crypto custody product. The headline and buttons come first, then a large mock panel with a balance, a bar chart, a list of assets and recent activity. All the figures are sample data.

## How it works

The light bar is four stacked elements: a wide blurred glow, a brighter core that slowly breathes, a hot strip and a thin white line. The dashboard is plain HTML with flexbox and a `7fr 5fr` grid, not a picture. A thin scan line travels along its top edge, and the script sets the end point from the panel's real width.

When the panel scrolls into view, an `IntersectionObserver` starts a cubic ease-out counter for the balance and lets the chart bars grow to the heights stored in `--h`. The Solana price is a small random walk that changes every 2.6 seconds.

## Details to look for

- Watch the Solana row: the price dims for a moment each time it changes.
- A soft green glow follows the mouse on devices with a fine pointer.
- Asset rows, cards and chart bars all react to hover.
- On narrow screens the panel becomes one column, and reduced motion skips the counting and stops the scan line.
