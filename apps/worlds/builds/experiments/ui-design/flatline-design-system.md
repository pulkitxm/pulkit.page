# Flatline Design System

Flatline is a fictional interface kit built on one rule: no shadows. Its page uses solid blocks of blue, green and amber, chunky Outfit headings and simple circles and squares. It walks through the principles, a parts showcase, the setup steps and the plans.

## How it works

Everything draws from a short list of Tailwind CSS v4 `@theme` colours. Without elevation, the page uses size and colour for emphasis: buttons grow to 1.05 on hover, the featured plan is scaled up, and sections switch to a full block of colour.

The hero picture is built from plain `div` elements laid out like a small app window, with three pieces that bob or rotate slowly through Motion. Decorative circles and rotated squares sit behind the text as small `Blob` and `Square` components. Inputs rest as a grey block and switch to white with a solid 2px blue border on focus.

## Details to look for

- Tab through the page: focus is a thick ring, and its colours change on coloured sections.
- Click into the demo input in "Every part, on the table" to see the border snap on.
- The first FAQ answer starts open, and opening another one closes it.
- On phones the menu opens below the header and locks page scroll.
