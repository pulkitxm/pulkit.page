# Vermillion Table

Vermillion Table is a fictional service that delivers food from carefully chosen restaurants. The page is a stack of rounded islands in cream, teal and vermillion, a little like cards on a tray. It shows three cuisines, the four phases of a delivery, an app section and a call for partner kitchens.

## How it works

The layout is made of repeated `island` blocks with the same radius and padding, spaced evenly in one column. Colour variants change the mood without new structure. Behind them, a fixed pseudo-element paints two large, faint radial gradients in opposite corners.

The phone in the app section is a rounded box with a `9 / 18.5` aspect ratio, a notch and a picture inside. It floats up and down on a six second loop in front of a VT watermark. Cards and phases carry a `--d` variable that sets their reveal delay, so each group appears in order.

## Details to look for

- Hover a cuisine card: its tint changes from teal to orange as the picture zooms.
- Press a button and it shrinks slightly under the pointer.
- Navigation links scroll to a point 96px above the section, so the sticky header does not cover it.
- With reduced motion on, links jump straight to the section and the reveals are skipped.
