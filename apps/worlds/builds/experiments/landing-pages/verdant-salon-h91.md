# Verdant Salon

Verdant Salon is a fictional social media agency with the manners of a luxury house. Its page uses cream paper, deep teal and brown ink, with large serif headings. It moves from headline numbers to three services, two case studies and an inquiry form.

## How it works

Pictures appear through a grid of tiles. The script reads the number of columns and rows from data attributes, then covers the picture with that many paper-coloured squares. When the picture scrolls into view, the squares shrink and fade. Their delays come from `i * 137 % total`, a cheap way to get a scattered order that is the same on every visit.

Each service row hides a preview picture. On wide screens, hovering the row slides it in from the left while it scales up and turns straight. Links scroll with a small script that leaves 90px for the fixed header.

## Details to look for

- Watch the hero and case study pictures break out of their tiles as you reach them.
- Hover a service row to show its preview and turn the arrow.
- Send the inquiry form: the button says Transmitting, then turns green and stays done.
- With reduced motion on, the pictures show without tiles and the counters skip to their final numbers.
