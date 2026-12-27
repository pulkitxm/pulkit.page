# Voltmark Engineer Terminal

A terminal window types out its own introduction on this portfolio for "voltmark.dev()", a fictional full-stack and systems engineer. The page is near-black with bright yellow accents and monospace type. It covers projects, work history, a tech marquee and an FAQ.

## How it works

The terminal waits until 30% of it is visible, then prints six lines one character at a time with a short random delay. The cursor is added back after every character so it always sits at the end.

Project filters read `data-category` on each card and toggle a `hide` class. The job history and FAQ are accordions that set `maxHeight` to the panel's `scrollHeight`, so each one opens to its exact size. Opening a job also fills its skill bars from a `data-w` value. In the hero, a blurred yellow shape follows the pointer by up to 30px behind a masked 64px grid.

## Details to look for

- Switch between All, Backend and Frontend to filter the four projects.
- Hover names in the tech marquee: each one takes its own brand colour.
- The plus sign in the FAQ turns 45 degrees to become a close icon.
- With reduced motion on, the terminal text appears with no typing delay and the yellow shape stays put.
