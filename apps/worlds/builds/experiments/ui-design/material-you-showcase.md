# Material You Showcase

Lumi is a made-up theming toolkit based on Google's Material You style. The page shows that look in use: soft lilac surfaces, pill buttons, very round cards and purple and rose colour roles. It includes a theme preview, tonal colour ramps, plans, a journal and questions.

## How it works

Colour roles such as primary, container and on-container are Tailwind CSS v4 theme tokens. Hover and pressed states are mixed from them with `color-mix()`, for example 8% of the primary colour over nothing for an outlined button. The palette itself is fixed on this page.

The tonal ramps are worked out in code. A small function turns two hex colours into RGB and blends nine steps between them. Behind the content, blurred shapes float on 16, 19 and 22 second loops with `mix-blend-mode`. Sections reveal through an `IntersectionObserver` hook, and icons are inline SVG components.

## Details to look for

- Hover the strips in the tonal ramps to stretch a single tone.
- Scroll past 600px and a floating plus button fades in, with a soft pulsing halo.
- FAQ answers open on their own, so you can keep several open together.
- Reduced motion stops the blobs and shows every section in place.
