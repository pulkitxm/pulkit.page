# Azimuth Realty Engine

Navy, white and a bright cobalt blue give this page a corporate, confident look. Azimuth is an invented marketing company for luxury property developers, so the page sells analytics, virtual tours and lead handling. The properties, sales figures and quote are made up too.

## How it works

The portfolio is a plain horizontal scroll container with its scrollbar hidden. The arrow buttons measure the first card, add the 28px gap and call `scrollBy`, so each click moves by one card at any screen size.

The closing card sits on three coloured layers that start hidden behind it. When 35 percent of the stack is visible, an `IntersectionObserver` adds a `fan` class, and each layer rotates and shifts by a different amount, like a spread pile of paper. The method section is a six-column grid with cards of different widths over a faint line pattern made from two gradients.

## Details to look for

- Hover the hero picture or a property card to bring it from greyscale into colour.
- The round phone button in the nav widens on hover to show the number.
- The Solutions menu opens into a large panel with two picture cards on wide screens.
- With reduced motion on, content appears without sliding in, and the closing cards fan out without waiting for scroll.
