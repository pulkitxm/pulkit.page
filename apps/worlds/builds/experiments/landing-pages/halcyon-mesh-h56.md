# Halcyon Mesh

Operations teams are the readers this page has in mind. Halcyon Mesh is a fictional platform that runs automated workflows for them, shown in near-black with teal and violet light. Small monospace labels that start with `//` give it the feel of a terminal.

## How it works

The dashboard in the hero is plain HTML, not a screenshot. Its execution log adds a line every 1.8 seconds, stamps it with the visitor's own clock time and keeps only the last six.

The node graph is drawn by script. It places fifteen SVG points on a loose five by three grid, nudges each one at random, then links every point to its two nearest neighbours. SVG `animate` tags make the dots pulse. The glow behind the dashboard follows the pointer by covering 8% of the remaining distance on each frame.

## Details to look for

- Hover Platform in the navigation to open a wide menu built with CSS alone.
- Button labels roll upward on hover to show a second copy of the text.
- On small screens the highlighted Scale plan moves to the top of the pricing list.
- With reduced motion on, the log stays at its first four lines and the glow stops following the pointer.
