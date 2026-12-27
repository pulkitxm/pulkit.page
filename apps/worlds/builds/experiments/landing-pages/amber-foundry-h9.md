# Amber Foundry

Cream paper, dark brown type and soft gold set the tone for Amber Foundry, a made-up studio that automates business workflows. The hero has a live network drawing in a wide rounded frame. After that come four solution panels, a method grid, three engagement plans and a list of questions.

## How it works

The network is drawn on a canvas. The script spreads points on a loose grid with random offsets and links each one to its two or three nearest neighbours. Up to 40 small particles travel along those links, and every node pulses on its own sine wave. An `IntersectionObserver` stops the drawing when the canvas is off screen.

The solutions section pairs four buttons with four mock panels. A timer moves to the next pair every 5.2 seconds, and clicking a button restarts both the timer and the gold progress line. The line is a `scaleX` transition, reset by forcing a reflow. Small screens get a simpler stacked version of the same content.

## Details to look for

- Click any of the four solution steps to jump to it and restart its progress line.
- Headlines land with a small bounce, while other blocks slide in from the side or below.
- Hover a name in the marquee and it hops up and darkens.
- With reduced motion on, the canvas draws a single still frame and the panels stop advancing.
