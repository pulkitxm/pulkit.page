# Clay Design System

Claymakers is a fictional component kit where every surface looks like soft modelling clay. The page uses a pale lavender canvas, candy-coloured orbs, Nunito headings and very round corners. It works as a product page and as a small playground for the kit's own buttons and inputs.

## How it works

Depth comes from stacked `box-shadow` values. Each raised surface has a dark drop shadow, a white highlight on the opposite side and two inset shadows, all wrapped in Tailwind CSS v4 utilities. Orbs read a CSS variable called `--orb`, so each one casts a shadow in its own colour.

Pressing a button scales it to 0.92 and swaps the raised shadow for an inset one, which makes it look pushed in. Large blurred blobs drift behind the page on 18 and 22 second loops. A `useReveal` hook sets a `data-shown` attribute when a section enters the view, and CSS runs the entrance from there.

## Details to look for

- Press the buttons in the playground: a counter keeps track of your "squishes".
- Focus the email field to see it change from sunken to a flat white card with a ring.
- Switch pricing between monthly and annual to recalculate the prices at 20% off.
- Escape closes the mobile menu, and reduced motion stills the floating shapes.
