# Archway Summit

Four tall pastel arches stand on a black page, each one holding a speaker. They belong to Archway Summit, an invented two-day developer conference in Lisbon. The page also has a schedule, a list of questions and a white ticket section at the end.

## How it works

The arches are plain boxes with a very large top border radius and hidden overflow. The abstract picture in each one is a CSS gradient, shown in greyscale and faded at the bottom with a mask. Hovering brings the colour back and lifts the arch by 10 pixels.

Both schedule days are in the HTML from the start, and the buttons only switch a `hidden` class. To replay the fade each time, the script removes the animation class, reads `offsetWidth` to force a reflow, then adds it again. The questions use native `details` and `summary` elements, so they open without any script and work from the keyboard.

## Details to look for

- Switch between Day 1 and Day 2 to see the list fade in again.
- Hover a session: its title takes the pastel colour set for that row and the arrow swings level.
- Hover one company in the logo row and the others dim.
- The arches go from four columns to two at 1024px, then to one at 560px.
