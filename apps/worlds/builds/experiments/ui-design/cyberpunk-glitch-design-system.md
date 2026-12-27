# Cyberpunk Glitch Design System

NEUROCITRINE is a made-up operating system for hackers in a science fiction city. The page looks like a neon terminal, with green, magenta and cyan glow on black, cut corners, scanlines and a headline that keeps splitting into colour layers. There is no framework here, only one HTML file, one stylesheet and one script.

## How it works

The glitch headline copies its own text from a `data-text` attribute into two pseudo-elements, colours them magenta and cyan, and moves them with `steps(2)` animations so they jump instead of slide. Panels get their cut corners from an eight-point `clip-path` polygon that reads its size from a CSS variable. Scanlines are a repeating gradient over the whole page, blended with `multiply`.

The console starts when an `IntersectionObserver` sees it, then types a fake breach log one character at a time. Commands type slower than their output, and the log clears and restarts after a pause. The telemetry panel tilts by up to three degrees each way as the pointer moves over it.

## Details to look for

- Scroll to the console and let it finish to see the log loop.
- Enter any handle in the access form to get a random node id, or leave it empty for an error.
- The FAQ keeps one answer open at a time, and Escape closes the mobile menu.
- Reduced motion prints the full console log at once and removes the panel tilt.
