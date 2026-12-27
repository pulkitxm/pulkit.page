# Monolith Grid Atelier

Monolith is an imaginary interior architecture studio with a love of empty space. Its page uses white, bone, sand and near-black, with all pictures turned grey. It is meant for clients planning a home, a shop or a piece of furniture.

## How it works

The hero shows its own grid. Three vertical and three horizontal hairlines are placed at 25%, 50% and 75% over the picture.

The Selected Work cards flip in 3D. Each card sets a `perspective`, and its inner layer turns 180 degrees with `preserve-3d` while `backface-visibility` hides the far side. The flip also runs on `:focus-within`, so keyboard users can reach the link on the back. The round seal is text set along a circular SVG path, turning once every 14 seconds.

## Details to look for

- Contact form labels float up when you focus a field or fill it in.
- The send button moves through Sending and Enquiry Received, turns green, then resets.
- The two stat tiles change colour on hover, one to black and one to sand.
- The menu button opens a full black screen that slides in from the right and closes with Escape.
