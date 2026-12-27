# Aperture Minimalist Dark

Aperture is a fictional deploy tool for developers who ship late at night. Its landing page keeps to slate blacks and one amber accent, with soft glows, glass cards and monospace labels. The hero shows a command palette that types a query and runs a pretend deploy.

## How it works

The palette is a scripted loop. A chain of `setTimeout` calls types "deploy production" one letter at a time, opens a log panel, prints four lines, waits and then starts again. The timers are stored in a ref and cleared when the component unmounts.

Entrances share a `useReveal` hook built on `IntersectionObserver`, and a `Reveal` wrapper adds a delay for staggering. The FAQ measures each answer with a `ResizeObserver`, so its `max-height` transition always has the right target. The backdrop stacks blurred amber shapes, a masked line grid, SVG noise and a vignette in one fixed layer.

## Details to look for

- Watch the command palette finish its deploy and loop.
- The stats count up once when they scroll into view.
- FAQ rows open one at a time, and the plus icon turns into a cross.
- Reduced motion shows the palette in its finished state and skips the reveals.
