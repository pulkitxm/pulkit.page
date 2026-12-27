# Cobalt Bento Folio

Nora Aveline, a fictional full-stack engineer, gets a portfolio laid out as a wall of frosted panels. The background is pale grey, the hero and contact blocks are solid cobalt blue, and everything sits on one grid. It packs an introduction, work history, skills, education and a contact form into a compact page.

## How it works

Each row is a 12-column CSS grid, and panels claim their width with `grid-column: span`. The frosted look comes from a semi-transparent fill, `backdrop-filter`, and a border plus an inner outline.

In the hero, pointer position is written into two custom properties, `--mx` and `--my`, which place the centre of a radial gradient. That gives the blue panel a soft light that follows the cursor. The skill ring is an SVG circle: the script sets its dash length to the circumference, then moves `stroke-dashoffset` until 92% is drawn. A small timer loop types and deletes the job titles.

## Details to look for

- Move the pointer over the blue hero panel to drag the highlight around.
- Submit the contact form empty to see a message per field. A valid entry swaps in a success panel, but nothing is sent.
- On phones the grid becomes one column and a round contact button appears in the corner.
- With reduced motion on, the counters, ring and typed text show their final state.
