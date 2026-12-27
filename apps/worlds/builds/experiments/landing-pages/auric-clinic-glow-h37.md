# Auric Clinic Glow

Clay, cream and soft shadows set a warm tone for Auric, an invented skincare clinic. The page opens with a large rounded hero and a floating pill-shaped nav, then covers treatments, the clinic's approach and a consultation prompt. Prices, ratings and figures are all sample content.

## How it works

Every word in the headline is its own span inside a line with hidden overflow. The words start 110 percent below the line. Once the page loads, the script gives each one a delay 60 milliseconds longer than the last, and they slide up into view.

The other sections fade in through an `IntersectionObserver`. A second observer waits until a figure is 60 percent visible, then counts it up from zero over 1.3 seconds. The mobile menu uses the `hidden` attribute with `aria-expanded` on its button, and a `matchMedia` listener closes it when the window grows past 1080px.

## Details to look for

- Press Tab on load to bring up a "Skip to content" link.
- Escape closes the mobile menu, and its two bars turn into a cross while it is open.
- Hover one of the three link panels below the hero to zoom its picture and move its arrow.
- Reduced motion stops the scrolling strip and shows the final figures without counting.
