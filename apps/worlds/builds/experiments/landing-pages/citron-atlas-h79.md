# Citron Atlas

Black surfaces and pale citron text set the mood for this business consulting page. The firm on it is called Meridian & Voss, and it is invented, as are its clients and results. You can browse sectors, compare services, read two case studies and see how a project is phased.

## How it works

The services block is a set of buttons beside a picture. Clicking one toggles classes on the matching picture, which fades in, and on the button, which gets a citron border and glow. Its text opens by animating `grid-template-rows` from `0fr` to `1fr`, so no height needs measuring.

Both sliders use native scrolling with `scroll-snap-type`, and one shared function wires up their arrow buttons. The moving strips are written once in the HTML. The script doubles their content only when motion is allowed, then CSS moves the track left by half its width.

## Details to look for

- The Solutions panel opens on hover and also when you reach it with the keyboard.
- On small screens the menu slides in from the right, and Escape closes it.
- Hover a sector card to zoom its picture slowly.
- Reduced motion keeps the strips still and shows the final figures without counting.
