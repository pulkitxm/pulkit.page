# Lumen Grove

Lumen Grove is an imaginary bathhouse in a forest, made for people who want a quiet day of steam, water and plants. Bone and dark pine cover most of the page, with acid lime used in small doses. All of it, styles and script included, lives in one HTML file.

## How it works

A lime dot follows the pointer. On every frame it covers 20% of the distance left to travel, which gives it a soft lag. It uses `mix-blend-mode: multiply`, so it tints whatever is beneath it, and it grows over links and buttons.

The rituals section pairs an accordion with a stack of pictures. One ritual is always open. Choosing another closes the first and crossfades to the matching picture, while `aria-expanded` and `aria-controls` keep the state clear for assistive tools. A soft mask fades both ends of the moving strip.

## Details to look for

- The lime dot is hidden on devices without hover.
- The moving strip pauses when you point at it.
- The mobile menu drops from the top and closes with Escape.
- On narrower screens the ritual pictures move above the list.
