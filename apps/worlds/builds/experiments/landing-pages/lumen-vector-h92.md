# Lumen Vector

Here a made-up growth studio pitches itself to ambitious brands in very large uppercase type. A dark hero with blurred colour glows gives way to white sections filled with lime, pink, yellow and blue cards. Tilted tags float around the headline like stickers.

## How it works

The three method cards begin stacked, small and invisible. When 40% of the deck is on screen, the script adds a `fan` class and CSS spreads them out, with the outer two turning 12 degrees each way.

The testimonial row is tied to scroll. The script measures how far the section has moved through the window and shifts the row sideways, up to 300 pixels either way. A flag limits this to one update per frame. Project cards draw their background again in a pseudo-element, so the picture can zoom on hover without moving the text.

## Details to look for

- Discover Our Method fills with blue from the bottom when you hover it.
- Service cards lift on hover and their titles turn orange.
- On phones the method cards fan out in a tighter stack that fits the screen.
- With reduced motion on, the testimonials stay still and the floating tags stop.
