# Rotating Headline Study

"Make your next idea" stays put while the word under it keeps changing: amazing, new, wonderful, beautiful, smart. The page wraps this headline study in a small fictional product shell called Motion Desk, with a ticker of sample numbers, a nav bar and a row of icons. Teal on dark blue is the main look, with a light theme too.

## How it works

All five words are in the page at once, stacked with absolute positioning inside a box that hides overflow. React state holds the index of the current word. Framer Motion springs that word to `y: 0`, while the others wait 150px above or below, depending on whether they come before or after it in the list.

A `setTimeout` in an effect moves to the next word every two seconds. The effect stops early when the rotation is paused or the visitor prefers reduced motion. Behind the text, two large blurred circles move over a dot grid made with a repeating radial gradient.

## Details to look for

- Pause the rotation, then step through the words yourself with "Next word".
- The theme follows your system setting at first, then remembers your choice in `localStorage`.
- The sun and moon icons swap with a rotation when you change theme.
- With reduced motion on, the words no longer change by themselves, but the button still works.
