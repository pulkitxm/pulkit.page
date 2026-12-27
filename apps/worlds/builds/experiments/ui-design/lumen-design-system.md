# Lumen Design System

Lumen is an invented interface kit for developer tools. The page is almost black with soft indigo light, thin borders and a mock console under the headline. It shows feature cards, colour and type tokens, live components and plans.

## How it works

Every card is a `SpotlightCard`. It tracks the mouse position inside its own box and paints a 320px radial gradient at that point in 15% indigo, fading in on enter and out on leave. A one-pixel gradient along the top edge makes each surface look lit from above.

The background stacks three blurred colour shapes that float at different speeds, a slow pulsing glow, a faint 64px grid and SVG noise. In the hero, `useScroll` and `useTransform` fade the text, shrink it to 95% and move it down 100px over the first 480px of scroll. Buttons sweep a strip of light across on hover.

## Details to look for

- Move the pointer slowly across the feature cards to follow the spotlight.
- Type a valid email in the components demo and the button changes to "Looks good".
- Watch the faint scan line move down the console mock.
- Reduced motion stops the floating lights and removes the scan line.
