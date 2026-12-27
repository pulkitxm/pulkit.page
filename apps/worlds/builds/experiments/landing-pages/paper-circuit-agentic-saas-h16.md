# Paper Circuit Agentic SaaS

Drift is an invented sales outreach tool, and this page sells it to go-to-market teams. The look is light grey paper with a dot grid, white cards, and indigo and magenta accents. Most of the hero is a full mock of the app, with a sidebar, metrics and a small workflow diagram.

## How it works

The app mock is real HTML inside a stage with `perspective: 1400px`. Mouse movement sets `rotateX` and `rotateY` on it, clamped to six degrees, with one update per animation frame. The wires between the workflow nodes are SVG paths with a dashed stroke, and animating `stroke-dashoffset` makes them flow.

The icon belt moves 44px every three seconds. The script clones the first few icons onto the end, then snaps back to the start with transitions off, so the loop has no visible jump. The feature section is a 12-column bento grid. The dot texture is a repeated `radial-gradient`.

## Details to look for

- Click the AI Sequence Engine node in the mock to refill its progress bar to a random level.
- Move the mouse along the giant Drift wordmark in the footer: nearby letters turn pink and grow.
- Hover the code panel to replay its lines one at a time.
- On phones the mock drops its sidebar and the testimonials become a swipeable row with scroll snap.
