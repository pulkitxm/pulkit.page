# Lumen Aurora Contact Card

Nova Härenberg is a made-up creative technologist, and this glass card is their contact page. It floats in the middle of a near-black screen while violet, teal and rose light moves slowly behind it. Everything fits on one card: a short bio, contact tiles, social links and a button that saves the contact.

## How it works

The aurora is four large radial gradients with `mix-blend-mode: screen`, blurred by their parent and moved by keyframes that last 24 to 34 seconds. An SVG noise layer adds grain. The card uses `backdrop-filter` to blur what is behind it.

On devices with a fine pointer, the script turns the cursor position into a tilt of up to three degrees each way, and moves a soft highlight with two custom properties. The text comes from one `PROFILE` object. "Save contact" uses the same object to build a vCard as a string, wraps it in a `Blob` and downloads it as a `.vcf` file.

## Details to look for

- Move the mouse over the card to see the tilt and the highlight follow it.
- The clock at the top shows live Stockholm time through `Intl.DateTimeFormat`.
- "Copy link" confirms with a small toast that is also announced to screen readers.
- With reduced motion on, the tilt, the drifting light and the staggered entrance are turned off.
