# Synapse Design System

Violet and cyan light glows behind this landing page for Synapse, a fictional dark design system. It has a floating glass nav, a short hero, a strip of made-up metrics, six principle cards and a sample token file.

## How it works

The ambient light is three large radial gradients with a 120px blur, each floating on its own loop of 8, 11 or 14 seconds. The main button hides a spinning `conic-gradient` behind a slightly smaller inner face, so only a thin line of moving colour shows around the edge. One word of the headline uses a gradient clipped to the text and slides it sideways.

The metrics strip is built in JavaScript from a list of label and value pairs. The script adds the set twice, and a CSS animation moves the track by exactly half its width, so the loop has no visible jump. Side fades are gradients in the page colour.

## Details to look for

- Look closely at the "Explore the System" button to see the light travel around its border.
- Cards lift on hover with a violet glow, and every third card, starting from the second, glows cyan instead.
- The copy button puts the token file on your clipboard and reads "Copied" for a moment.
- Hero lines appear one after another on load.
