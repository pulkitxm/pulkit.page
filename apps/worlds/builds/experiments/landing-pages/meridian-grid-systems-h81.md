# Meridian Grid Systems

Meridian is a fictional company that automates routine work for large businesses. Its page looks like a technical sheet: warm paper, thin black rules, square corners and hard blocks of signal green and blue. Nearly every section is a visible grid.

## How it works

The four process cards arrive together. When the group scrolls into view, each card plays the same keyframes 0.12 seconds after the last, rising past its resting place and settling back. On wide screens the cards also step down the page through growing top margins.

Card artwork is blended into the card colour with `mix-blend-mode`, using multiply on light cards and screen on the blue one. The pricing section starts on annual rates, and the toggle swaps each figure from `data-m` and `data-a` attributes. The stats count up over 1.4 seconds.

## Details to look for

- The header clock is live and shows the time on your own device.
- Navigation links grow an underline from the centre on hover.
- Submitting the contact form turns the button green with the word Received, then resets it.
- On small screens the navigation scrolls sideways instead of hiding behind a menu button.
