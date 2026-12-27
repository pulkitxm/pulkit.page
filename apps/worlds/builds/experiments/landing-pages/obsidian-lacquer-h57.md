# Obsidian Lacquer

Car owners who care about a perfect finish are the crowd for Obsidian Lacquer, a fictional detailing studio. The page is pure black with a single strong red, and one word in most headings switches to red italic serif. Tall picture cards carry the services and process.

## How it works

The hero picture has two movements at once. A 24 second keyframe loop slowly zooms it through `transform`, while the script moves it against the pointer through the separate `translate` property. Because the two properties are independent, neither cancels the other. The pointer effect only runs on devices with a fine pointer.

The gallery is a scrolling row with snap points. Its arrows measure one item, add the gap and scroll by that amount. The billing switch updates prices, the period label and a savings note in one function, and sets `aria-pressed` on both buttons.

## Details to look for

- Hover a process card and its description fades up from the bottom.
- On smaller screens those descriptions are always visible.
- The billing switch has a white thumb that slides between Monthly and Yearly.
- Reduced motion stops the hero zoom, the pointer effect and the reveals.
