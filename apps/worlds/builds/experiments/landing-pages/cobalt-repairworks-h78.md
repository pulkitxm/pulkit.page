# Cobalt Repairworks

This is a landing page for RepairWorks, a fictional electronics repair bench in Portland. It walks a visitor from device types to repair prices to a booking panel. The look is warm off-white paper with one strong cobalt blue, small monospace labels and little rounded blue squares instead of icons.

## How it works

The page is plain HTML with one stylesheet and a short script. There are no photos. Every picture is a `div` painted with a radial gradient, a diagonal repeating gradient and a linear base, and `hue-rotate` turns it into three variants. Two fixed layers on `body` add a soft vignette and a faint grain made from an inline SVG `feTurbulence` filter.

An `IntersectionObserver` adds a class to each block once, so it fades up a single time. Inside grids, the script gives each card 90ms more delay than the one before. The scroll handler runs through `requestAnimationFrame` and only toggles a header class after 40px.

## Details to look for

- Hover the strip of made-up device brands and the marquee pauses.
- Hover the logo in the header and its blue square turns 45 degrees.
- Keyboard focus gets a clear cobalt outline on every link and button.
- With reduced motion on, the marquee stops and all sections show straight away.
