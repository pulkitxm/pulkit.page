# Evergreen Ledger

Here is an editorial page for Meridian Grove, a fictional investment firm that backs founders. Deep pine green, pale lime and bone white carry the whole design. It moves from a dark hero with three figure cards into services, principles, articles and a contact section. The figures are sample copy.

## How it works

The services section is the main idea. Each of the three panels is `position: sticky` with a slightly larger `top` value than the last, so they pile up like cards as you scroll. The first is lime, the second white and the third pine.

Entrances use one `IntersectionObserver`. Blocks normally rise 40px, but on wide screens the `from-left` and `from-right` classes slide them in sideways instead. Small `d1` to `d3` classes set the stagger. The header is a floating pill with a backdrop blur, and it gets a `scrolled` class after 50px.

## Details to look for

- Scroll slowly through the services to see the three panels stack with their top edges showing.
- Article summaries are clamped to three lines, and the cover art zooms a little on hover.
- The mobile menu drops below the pill, keeps `aria-expanded` in sync and closes after a tap.
- Reduced motion shows all content at once and turns off smooth scrolling.
