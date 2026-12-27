# Verdant Spine Clinic

A calm green and grey page for Verdant Spine, a fictional chiropractic clinic. The appointment form sits right in the hero, on a frosted card over the main picture. Below it are three treatments, the steps of a recovery plan, patient quotes and journal posts.

## How it works

The section on how it works has two columns. The green panel on the left uses `position: sticky`, so it stays in view while the three steps scroll past on the right. On tablets and phones the columns stack and the panel scrolls normally.

The testimonial slider is a native scroll area with `scroll-snap-type`. The arrow buttons call `scrollBy` with the width of one card plus the gap, and a scroll listener fades an arrow when you reach that end. A second `IntersectionObserver` watches the main sections and moves the active state in the navigation.

## Details to look for

- Swipe the testimonials or use the arrows, and see the arrows dim at either end.
- Hover Pages in the navigation to open a small dropdown.
- The slider shows three cards on desktop, two on tablets and one on phones.
- The Expert Care strip fades at both edges with a gradient mask.
