# Verdant Pledge Bento

This campaign page is for Verdant Pledge, an invented conservation group. Rounded cards, white space and a fresh lime green keep it light and friendly. It lists the group's missions in a table, four environmental problems, a few impact numbers and common questions.

## How it works

The hero is two large cards in a `5fr 7fr` grid. The right one layers small floating pieces over a picture: a frosted team card, two map-style markers and an info box. The frosted look comes from a translucent background with `backdrop-filter`. Two pieces float in with a CSS animation as the page loads.

The missions table is made of grid rows, not a real table. Each row holds a hidden picture that fades in and tilts by three degrees on hover. The impact card uses two heavily blurred lime circles as background light, and its counters support prefixes, suffixes and decimals.

## Details to look for

- Move down the missions list and watch the preview picture change with each row.
- The FAQ uses native `details` elements, so it works with the keyboard and without JavaScript.
- On phones the table drops its tags and previews to keep the rows readable.
- Reduced motion turns off the floating cards, the pulsing dot, the reveals and the number count.
