# Voltline Resume

Here is a resume that prints as well as it scrolls. It belongs to Ava Voss, an invented senior software engineer, and uses a neo-brutalist look with thick ink borders, orange and amber blocks and a cobalt accent. Experience, education and skills all fit on one page.

## How it works

The bold cards share a `brut` class. Its `::after` draws an orange outline set off from the box, and the offset grows from 8px to 12px on hover. The slanted bands use `skewY(-2deg)`, and an inner wrapper is skewed back by the same amount so the text stays level.

A rotated gradient wedge sits behind the hero and moves at 8% of the scroll distance, updated once per frame. Anchor clicks are handled in script so the page stops 90px above each section, which clears the sticky header. The download buttons call `window.print()`, and a `@media print` block turns the page into a clean document.

## Details to look for

- Press a download button to see the print version. The header, footer, wedge and closing section are gone.
- Hover the cards and watch the orange outline step away.
- On small screens the slant drops from two degrees to one.
- Reduced motion makes anchor jumps instant and holds the wedge still.
