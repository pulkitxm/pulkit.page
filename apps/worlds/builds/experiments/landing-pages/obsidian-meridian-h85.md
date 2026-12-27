# Obsidian Meridian

This is a one-page portfolio for a fictional architecture studio and property developer called Obsidian Meridian. It is nearly black, with off-white type, thin hairlines and a brass accent. The studio name fills the top of the page, followed by a manifesto, four residences, a three-step process and an inquiry form.

## How it works

The script splits each line of the wordmark into one `span` per letter and gives every letter a slightly later `transition-delay`, so the name rises into place from left to right. Sections marked `data-reveal` start 40px lower and settle when an `IntersectionObserver` sees them. A second observer starts the stat counters, which run on `requestAnimationFrame` with a cubic ease-out.

There are no photos. Each picture is a CSS background made from a radial gradient, a repeating diagonal line pattern and a linear gradient. `hue-rotate` and different background positions turn that one recipe into several images.

## Details to look for

- Hover a project card: the picture scales up and darkens while the year tag turns brass.
- Send the inquiry form to see the button go from Processing to Inquiry Sent, then reset. Nothing leaves the page.
- The wide feature picture zooms slowly back and forth on a 22 second loop.
- With reduced motion on, the letters, reveals and counters go straight to their final state.
