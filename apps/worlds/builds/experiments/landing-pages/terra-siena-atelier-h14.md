# Terra Siena Atelier

Terra Siena is a made-up ceramics studio in Puglia, and this page presents its collections. Bone and oat backgrounds, dark clay brown and a strong terracotta set the mood, along with a faint noise texture. The centrepiece is a deck of five collection cards on a dark stage.

## How it works

The deck starts as a stack. Each card has an index in a `--i` variable, and `calc(var(--i) * 3deg)` gives it a slight turn. When a quarter of the stage is visible, the script adds a `spread` class and every card moves to its own place in a fan. Tablet and phone sizes have their own positions. On phones, two cards sit above a middle card and two below it.

Headlines are split into words by a small regular expression that keeps `em` tags whole. Each word becomes a `span` with a 40ms step in its delay. The reasons section uses 3D flip cards built with `perspective`, `preserve-3d` and `backface-visibility`.

## Details to look for

- Hover a collection card to bring it to the front and show its name.
- The three flip cards turn on hover. On touch screens you tap them instead.
- Hover the hero picture strip to pause it.
- The FAQ keeps one answer open at a time, and its plus icon rotates into a cross.
