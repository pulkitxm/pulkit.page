# Mosaic Motion

Mosaic Motion is a 30-second film where a camera moves across a gold mosaic mural. The stone tiles come apart and settle into new scenes as it passes. It is also a small engine, so you can turn two of your own images into the same kind of animation.

## What it does

- Plays a full journey: a portrait, a lounge gate, a flight seat, a suite, a dinner and a travel card
- Isolates a single transformation in a lab view
- Lets you change tile motion, softness, lighting, grain and length
- Offers automatic, spiral, wave and curtain reveals
- Converts any two SVG, PNG or JPEG images into a mosaic pair
- Renders at 1080p, with a smaller preview option

## How it works

A build script turns each illustration into irregular stone tiles, 84,375 per panel by default. The images in a pair share the same tile geometry, and the script records which tiles change between them. Only those tiles need to move.

Every frame is computed from its frame number and a seed, with no state carried over from the frame before. You can jump to any point or render frames in parallel and get the same picture. Scene times are written against a 30-second timeline, and one setting stretches the whole film, soundtrack included.

The tests check that the camera holds still during transformations and that every tile ends up settled.

## Good to know

The film rebuilds the movement and look of a reference video with a different design. The illustrations, lettering and soundtrack are original. You need Node.js 22.18 or later, and you must run `npm run assets` once before the first preview.
