# unshrink

unshrink is a small image lightbox for websites. The picture on the page grows into the viewer, follows your fingers, and goes back to the exact place it came from. I built it for the photos on this site, and they all open with it.

It is one import and one call, with no dependencies and no stylesheet to add. It works in current versions of Chrome, Edge, Safari and Firefox. Without JavaScript, or in a new tab, the link simply opens the image. MIT licensed.

## What it does

- Opens square crops, rounded corners and circles to their full shape, and closes them back into it
- Lets you grab, reverse or close a picture in the middle of any movement
- Answers to swipe, pinch, double tap, pull to close, mouse wheel, trackpad and keyboard
- Groups pictures into galleries with captions, thumbnails and a slideshow
- Changes its backdrop, buttons, movement and colors through options and CSS variables
- Switches to a short fade for people who ask their system for less motion

## How it works

The page itself only carries a small click handler. The viewer loads when someone hovers over, touches or focuses a picture, and the gestures follow after it. That keeps it the smallest of the six lightboxes in [its benchmarks](https://unshrink.pulkit.page/benchmarks), both on page load and with a picture open. Some of the others do less work while opening, changing and closing pictures, and the charts show that too.

The viewer is built on the browser's own dialog element, so keyboard focus stays inside it and the page behind goes quiet.
