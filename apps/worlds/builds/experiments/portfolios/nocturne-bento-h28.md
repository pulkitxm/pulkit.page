# Nocturne Bento

Mira Voss, a made-up product designer in Berlin, gets a dark portfolio with one lime accent. The hero is a bento grid of blurred glass panels that hold a name, a portrait, a quote, a call to action and a few stats. Behind it, a tilted grid drifts towards the viewer.

## How it works

The hero is a 12-column CSS grid, and each panel spans a different number of columns. The moving floor is two linear gradients on an oversized layer. It is tilted with `perspective` and `rotateX(22deg)`, then panned by animating `background-position`.

Parallax comes from one `mousemove` listener. It stores the pointer as values from -1 to 1 and applies them once per frame with `requestAnimationFrame`. Every panel has its own `data-parallax` depth and moves against the pointer, while a blurred lime orb moves with it. The header uses `mix-blend-mode: difference` so it stays readable over anything.

## Details to look for

- Move the mouse over the hero and watch the panels shift by different amounts.
- The contact form checks each field, and errors clear while you type. Nothing is sent.
- Below 1024px the bento grid becomes two columns.
- Parallax is off for touch pointers and for reduced motion.
