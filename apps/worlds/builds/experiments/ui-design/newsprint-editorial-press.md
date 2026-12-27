# Newsprint Editorial Press

The Newsprint is an invented daily paper about machine intelligence, laid out like a broadsheet front page. It uses black ink on warm paper, visible column rules, square corners and small touches of red. Stories, desks, subscriptions and letters to the editor each get a numbered section.

## How it works

The Tailwind CSS config sets every border radius to zero, so nothing can be rounded by accident. A 12-column grid holds the front page, with a `::first-letter` drop cap on the opening text. The paper grain is a tiny 4px SVG tile, and a halftone dot pattern sits over the pictures, which are patterned placeholders in greyscale.

The headline rises in three steps with small CSS delays. The black news ticker is two copies of the same row moving side by side. Below it, blocks fade up through a shared `IntersectionObserver` component. The date in the top strip is the real current date, formatted in the browser.

## Details to look for

- Hover the ticker to pause it.
- Hover a dispatch: the card shifts up and left and gains a hard black shadow. Point at its picture to warm it from grey.
- The masthead gets slimmer once you start to scroll.
- On small screens the menu becomes a numbered index and the page behind it stops scrolling.
