# Playful Geometric Design System

Blobby is a fictional no-code kit for cheerful brand sites. Its page looks like a sticker book, with cream paper, violet, pink, amber and mint shapes, dark outlines and solid offset shadows. A smiling character made of simple shapes greets you in the hero.

## How it works

One `pop` class controls every sticker shadow through three custom properties: horizontal offset, vertical offset and colour. Hover and press states only change those values, and an overshooting `cubic-bezier` curve adds the spring. Cards, buttons and FAQ rows all reuse it.

The loose triangles, rings, pills and plus signs are small React components. Each takes a colour, a size, a rotation and a float speed. The rotation is passed into the keyframes as a variable, so a shape keeps its tilt while it drifts. The hero character is one inline SVG, clipped to a blob with dot and stripe patterns.

## Details to look for

- Hover either marquee row to pause it. The two rows move in opposite directions.
- Icons wiggle and cards tilt slightly when you point at them.
- Open an FAQ row and its shadow changes from grey to violet.
- Reduced motion stops the floating shapes and the button lift.
