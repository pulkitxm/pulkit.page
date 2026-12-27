# Kinetic Typography Poster

MotionType is an imaginary typography festival in Berlin, and this is its event page. It behaves like a poster that moves: huge uppercase Space Grotesk on near-black, one acid yellow, and strips of text that run across the screen. Below the headline you find the manifesto, passes, questions and a ticket form.

## How it works

The hero uses Framer Motion's `useScroll` and `useTransform`. Over the first 40% of its scroll range the headline grows to 1.2 times its size, and it fades out just after. The running strips come from `react-fast-marquee`, wrapped in a component that swaps to a static, scrollable row when reduced motion is on.

The three rule cards use `position: sticky` with a `top` value that grows by 2.5rem per card, so they stack like sheets of paper. Text reveals wipe in with an animated `clip-path` inset. Grid lines are only a 1px gap showing the background colour behind.

## Details to look for

- Scroll through "Three Rules" to stack the cards, then hover one to flip it to yellow.
- On larger screens, hover the payoff grid to slide each title and reveal its text.
- FAQ answers open with a spring instead of a fixed duration.
- Reduced motion freezes the strips and turns off the hero zoom and reveals.
