# Retro 90s Nostalgia Design System

WEBMASTER 95 recreates a 1997 homepage inside a Windows 95 desktop. It is a made-up design system with grey bevelled windows, rainbow text, a scrolling welcome message and a taskbar fixed to the bottom. The parts on show range from form controls to a visitor counter and a guestbook.

## How it works

The bevels need no images. Each control has four border colours, light on two sides and dark on the other two, plus inset shadows. Pressing a button swaps those colours, so it seems to sink, and moves it by 1px. The checked desktop pattern is four CSS gradients on a 4px tile.

Plain JavaScript runs the toys. The visitor counter draws each digit in its own box and counts up to 1,048,576, which is 2 to the power of 20. The MIDI button plays four short square-wave notes through the Web Audio API. Guestbook entries are added with `textContent`, so typed HTML stays as text.

## Details to look for

- Open the Start menu, then press Escape to close it and return focus to the button.
- Click a colour token to copy its hex code.
- Sign the guestbook: your entry goes to the top and the window title updates its count.
- Reduced motion stops the marquee, the blinking cursor and the rainbow text.
