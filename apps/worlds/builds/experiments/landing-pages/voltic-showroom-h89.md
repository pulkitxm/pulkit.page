# Voltic Showroom

Voltic is a fictional chain of electronics showrooms where you try the gear before you buy it. The page walks through products on demo, showroom zones, in-store deals and ways to get in touch. It uses warm stone and greige panels, near-black text and a sharp lime accent.

## How it works

The product strip is a flex row on an endless CSS animation. The script clones every card once and marks the copies `aria-hidden`, so sliding the track by -50% loops without a gap. The advantage section pairs an accordion with a stack of slides: clicking a title moves the `active` class on both, which opens the text through `max-height` and fades in the matching panel.

A small lime dot trails the mouse. Each frame it covers 20% of the remaining distance, and `mix-blend-mode: difference` keeps it visible on any surface. The pictures are plain CSS too, layered from radial, repeating and linear gradients.

## Details to look for

- Hover the product strip to pause it, then hover a zone card to see its arrow turn lime.
- The cursor dot grows over links and buttons, and stays hidden on touch devices.
- Below 768px the nav becomes a full-screen menu that slides in from the right.
- With reduced motion on, the marquee, the hero zoom and the scroll reveals all stop.
