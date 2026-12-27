# Opus in Motion

Opus in Motion is a 15-second motion design reel. Every frame and every sound comes from code. There is no editing timeline and no stock audio.

## What it does

- Opens with a bouncing ball that shows squash, stretch and spacing
- Builds a line of type, then dives through the letter O
- Rotates and flips a grid of Bauhaus tiles on the beat
- Melts circles into glossy blobs that merge into a sphere
- Breaks a 3D shape into 720 cubes and flies through the tunnel they form
- Rearranges a grid of panels into two bento layouts
- Turns 9,000 particles into a galaxy, then into the title

## How it works

The piece is exactly 32 beats long: eight bars at 128 BPM, with one chapter per bar. It renders at 1920 by 1080 and 60 frames per second. All timing comes from a single file, `src/timeline.ts`, so picture and sound share the same beat grid.

The soundtrack is made by a small synthesizer script. It writes a WAV file and puts every hit, whoosh and pop on that grid. Remotion renders the React scenes frame by frame, and Three.js handles the 3D chapter. SVG filters make the blobs, the smears and the film grain. Motion blur is added only to the fastest moves.

Each chapter hands its last shape to the next one. At the end, everything collapses back into the dot that started the reel.

## Good to know

You need Node 23.6 or newer, because the music script uses Node's built-in TypeScript support. Run `npm run studio` to scrub through the reel in a browser, or `npm run render` to make the audio and the MP4.
