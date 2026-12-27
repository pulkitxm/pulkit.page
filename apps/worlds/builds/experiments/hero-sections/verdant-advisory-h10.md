# Verdant Advisory

Verdant is a fictional strategy firm, and its landing page opens with one large dark green card. Serif headlines, pill buttons and plenty of white space carry the page from there. Below the hero come sample figures, a three-step method and a closing call to book a consultation.

## How it works

The hero card is a two-column grid on top of layered radial gradients, with an abstract CSS picture on the right. The picture and a small glass panel on top of it share one `floaty` keyframe loop. The panel starts three seconds in, half a cycle away, so the two move against each other.

One `IntersectionObserver` fades sections in as they arrive. A second one waits until a figure is 60 percent visible, then counts it up with `requestAnimationFrame` and a cubic ease-out. Target values and suffixes come from data attributes in the HTML. The row of invented client names is a doubled list that scrolls by half its width.

## Details to look for

- Hover any pill button and the arrow springs forward inside its circle.
- The name marquee pauses while the pointer is over it.
- The header gains a border and a soft shadow after 12 pixels of scroll.
- Below 1024px the links move into a burger menu, and reduced motion shows the final numbers at once.
