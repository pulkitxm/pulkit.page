# Art Deco Gatsby Showcase

Gold lines on black, slow sunbursts and Roman numerals set the scene for The Gilded Hour, an invented members' club in 1920s style. The page works as a small Art Deco design system, with cards, tiers, a timeline, an accordion and a form that all share the same sharp geometry.

## How it works

The sunburst behind the hero is a `repeating-conic-gradient` with thin gold wedges. A radial mask fades it out, and it takes 220 seconds to turn once. The crosshatch over the page is two repeating gradients at 45 degrees in opposite directions.

Diamonds are squares rotated 45 degrees with their contents rotated back. On a card hover, both rotations go to zero, so the diamond becomes a square while the icon turns with it. Colours, glows and spacing come from CSS custom properties, and the corner radius token is set to 0. Reveals use an `IntersectionObserver`, with a timer that shows anything still hidden after 3.5 seconds.

## Details to look for

- Hover or tab to a card: it lifts, its gold top line widens and the diamond squares up.
- The accordion keeps one answer open and resizes it if the window changes.
- Send the form to get a thank-you line that names your chosen tier. Nothing leaves the page.
- Reduced motion stops the turning rays and the grain.
