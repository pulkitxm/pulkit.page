# Bitcoin DeFi Aurum

This is a landing page for AURUM, an invented protocol for earning yield on Bitcoin. It is near-black with orange and gold gradients, monospace labels and a glowing coin that floats beside the headline. All the prices, yields and vault totals on it are sample data.

## How it works

The orbiting coin is pure CSS. Three nested rings use the same `spin` keyframes at 18, 14 and 10 seconds, with the middle one reversed, and small dots sit on the ring edges. The whole group floats on its own loop, and three glass cards drift around it with different delays.

The ticker duplicates its list and slides by -50% so the loop has no visible join. A CSS mask fades both ends. The big numbers wait for an `IntersectionObserver`, then count up with an ease-out cubic curve in `requestAnimationFrame`. Button and card styles are defined as variants with `class-variance-authority`.

## Details to look for

- Hover the ticker to pause it.
- Scroll to "Four blocks to digital gold" for a timeline that alternates left and right, with a pulsing number on each node.
- Submit the email form and it swaps to a confirmation message in place.
- Reduced motion shows final numbers and all sections straight away.
