# Luxury Editorial Design System

MAISON is an invented Paris design house, and the page reads like its printed catalogue. It uses warm off-white paper, charcoal text, thin rules and a touch of gold, with large Playfair Display headings. Sections cover the collection, the history of the house, a journal, enquiries and a letter signup.

## How it works

Everything sits on a 12-column grid with uneven column starts, so text and picture blocks land off centre and swap sides from row to row. Four fixed vertical hairlines at 16.6%, 38.2%, 61.8% and 83.4% run behind the whole page. Vertical captions use `writing-mode: vertical-rl`, and the opening paragraph has a `::first-letter` drop cap.

The hero lines rise in one by one with a blur that clears, timed by CSS `animation-delay`. Motion is slow on purpose: buttons take half a second and picture panels take 1.5 seconds. The primary button hides a gold layer off its left edge and slides it across on hover.

## Details to look for

- Hover a picture panel and wait: it moves from grey to colour while it scales up.
- Hover the dark buttons to see the gold slide in from the left.
- The FAQ opens one answer at a time and turns the active question gold.
- Reduced motion cuts the long transitions and stops the zoom on pictures.
