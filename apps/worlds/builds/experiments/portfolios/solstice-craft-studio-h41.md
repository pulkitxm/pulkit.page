# Solstice Craft Studio

Warm cream paper and sunset orange gradients fill this portfolio for Nova Ayala, a fictional product designer who runs Solstice Studio in Lisbon. The hero portrait is a card ringed by tiny floating interface pieces. Further down there is a tilted wall of projects, a process line and a newsletter form.

## How it works

The small cards around the portrait are plain HTML and CSS: colour swatches, a phone, a nav bar, a type sample. Each one floats on its own loop, with a `--d` variable setting a duration between 7 and 12 seconds.

On wide screens the project strip is tilted with `perspective(1200px) rotateX(24deg) rotateY(-6deg)`. The script clones the cards, so the track can slide by half its width and repeat without a gap. The logo row works another way. A `requestAnimationFrame` loop moves it half a pixel per frame, and an `IntersectionObserver` stops the loop when the row is off screen.

## Details to look for

- Hover the project strip to pause it.
- Open the menu: the words MENU and CLOSE slide past each other while two lines form an X.
- The process line fills from left to right when it scrolls into view.
- Reduced motion stops the floating cards and both strips.
