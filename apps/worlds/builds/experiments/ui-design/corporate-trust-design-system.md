# Corporate Trust Design System

Northwind is an invented operations platform for business teams. Its landing page is bright and tidy, with an indigo to violet gradient, soft coloured shadows and Plus Jakarta Sans type. A tilted product dashboard sits beside the headline, followed by features, sample panels, plans and questions.

## How it works

The dashboard mockup is real HTML inside a parent with `perspective: 2000px`. It starts at `rotateX(6deg) rotateY(-14deg)` and turns closer to flat on hover, while two small cards float around it. The sparkline is an inline SVG with a gradient line and a fading fill.

The count-up hook takes a finished string such as "12,000+" and splits it into prefix, number and suffix with a regular expression. It then animates only the number and keeps the commas and decimals. Entrances use shared Motion variants with one easing curve, and the FAQ is built from native `details` and `summary` elements.

## Details to look for

- Hover the hero dashboard and the feature panels to see them turn towards you.
- Feature rows alternate sides on large screens and stack on small ones.
- Press Tab first to reach a "Skip to content" link.
- Reduced motion removes the hero tilt, the drifting blobs and the count-up.
