# Bauhaus Form Follows Function

Werkbund is a made-up design system presented like a 1920s Bauhaus poster. The page uses red, blue and yellow blocks, thick black borders, heavy uppercase Outfit type and hard offset shadows. It runs from a geometric hero through features, process steps, plans, a journal and questions.

## How it works

The look comes from a small set of Tailwind CSS v4 `@theme` tokens: three primaries, one ink colour and four shadow sizes with zero blur. A `Shape` component draws every circle, square and triangle in plain CSS, with `clip-path: polygon()` for the triangles. Dot grids and hatching are repeating gradients.

The hero composition is absolutely positioned shapes over a blue dotted panel, with one large ring turning over 32 seconds. Text rises in with staggered `animation-delay` values. The FAQ keeps one open index in React state and animates each answer by moving `grid-template-rows` from `0fr` to `1fr`.

## Details to look for

- Press any button: it shifts 2px down and right and loses its shadow, like a key being pushed in.
- Hover the logo and the circle grows, the square turns 45 degrees and the triangle lifts.
- Open a question and its header turns red while the answer sits on pale yellow.
- Reduced motion stops the spinning ring, the word marquee and the entrance animations.
