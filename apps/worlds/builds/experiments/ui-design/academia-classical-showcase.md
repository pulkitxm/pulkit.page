# Academia Classical Showcase

Dark wood tones, brass gradients and crimson wax seals dress this site for The Athenæum, an imaginary private library for old and difficult books. Sections are numbered as volumes in Roman numerals. The copy stays in character all the way down to the form errors.

## How it works

The look comes from a set of CSS custom properties for colours, brass gradients, engraved shadows and a sepia filter. Pictures sit in arched frames made with an uneven `border-radius`, and the filter fades to normal on hover. Large first letters use `::first-letter` with a float, and corner brackets are drawn with pseudo-elements.

The timeline is a three-column grid with a diamond node in the middle, and odd and even rows place their cards on opposite sides. The FAQ keeps one answer open at a time by setting `maxHeight` from `scrollHeight`. Stats count up when their block scrolls into view, and the marquee copies its own content to loop.

## Details to look for

- Hover any arched picture to lift the sepia tone.
- Submit the admission form empty to read an error written in the library's voice. Nothing is sent.
- On small screens the menu becomes a full-screen drawer that closes with Escape.
- There is a skip link and a brass focus ring for keyboard users.
