# Claywell Solene

Terracotta on cream makes this clinic page feel warm instead of clinical. Solène is an imaginary movement and recovery clinic with branches in London, Aspen and Zürich. The page explains its method, lists four programs and ends with a call to book an assessment, and its success rates are sample numbers.

## How it works

A small script splits each heading into words but keeps line breaks and the coloured accent word intact. Every word gets a delay 60 milliseconds longer than the last, then rises 14 pixels as it fades in. Whole blocks also slide in from the left, right or below when an `IntersectionObserver` sees them.

A fixed layer over the whole page adds light paper grain. It is an inline SVG noise filter at 3.5 percent opacity, blended with `multiply`. The thin lines between the program cards are not borders. They are 1px grid gaps that show the background colour behind.

## Details to look for

- Hover a program card and its picture goes from greyscale to colour.
- The strip of treatments pauses under the pointer.
- On phones the figure and quote cards stop overlapping the pictures and sit below them.
- Reduced motion stops the strip and shows all headings and blocks at once.
