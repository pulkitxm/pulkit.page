# Vaporwave Outrun Design System

NEONWAVE OS is a pretend operating system from the year 2088, shown as a neon landing page. A magenta grid runs to the horizon under a blurred orange and pink sun, with scanlines over everything. Terminal windows, a file browser and a chat log hold the content.

## How it works

The floor is one pseudo-element with two line gradients. It is tipped back with `rotateX(70deg)` inside a 500px `perspective`, and a mask fades its far edge. The scanlines are a fixed layer above the page with a 4px repeating gradient, and `pointer-events: none` lets clicks pass through.

Buttons are skewed by 12 degrees, and an inner `span` is skewed back so the text stays upright. In the hero, a chain of timeouts types five boot messages one character at a time. Motion reveals the sections with linear easing, which suits the machine theme.

## Details to look for

- Hover a button: it straightens up and fills with neon.
- Hover a module card and its diamond icon frame turns, while the icon inside stays upright.
- Pick a file in the file browser to read its contents and update the status bar.
- Reduced motion stops the scanlines, the marquee and the blinking cursor.
