# Handcraft Paper UI

Scribbly is an imaginary whiteboard app for teams that like to sketch. The page looks like a notebook, with dotted paper, sticky notes, tape, pins and handwritten Kalam and Patrick Hand type. Red and blue pen marks point you towards the parts that matter.

## How it works

The wobbly outlines are ordinary borders with uneven `border-radius` values. Each corner gets a different horizontal and vertical radius, such as `255px 15px 225px 15px / 15px 225px 15px 255px`, so no edge looks ruler straight. The dotted paper is a 24px radial gradient fixed to the background.

Arrows, corner frames and the whole brainstorm board in the hero are inline SVG. Dashed lines appear to march because a keyframe moves their `stroke-dashoffset`. Shadows are solid offsets with no blur. Buttons slide into their own shadow on hover, then sit flat on click. Sections fade in through an `IntersectionObserver` hook.

## Details to look for

- Hover a card and it tilts and lifts like loose paper.
- Click any button slowly to feel the two-step press.
- Look for the marching dashed outline around the "most loved" plan.
- Focus rings are dashed blue lines, and reduced motion shows sections without the fade.
