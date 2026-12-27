# Shader Animation Showcase

Thin rings of red, green and blue light spread out from the centre of a dark navy page. This is a showcase for one reusable shader component, laid out like a short guide with a live preview, setup steps, usage code and a few questions and answers.

## How it works

Three.js draws a single flat plane that covers the canvas, and a fragment shader does the rest. It centres the coordinates and corrects them for the aspect ratio. For each colour channel it adds up five lines, where brightness is a small number divided by the distance to a moving ring. Each channel runs slightly out of step with the others, which splits the light into colours.

A `mod(uv.x + uv.y, 0.2)` term breaks the smooth circles into diagonal steps. The React component sets everything up in one `useEffect`, listens for resize, and disposes the renderer, geometry and material when it unmounts.

## Details to look for

- Look at the ring edges, where the red, green and blue lines separate.
- The same component runs twice: behind the hero and again in the preview card.
- Hero text fades up in steps, one line after another.
- Nav links jump to the setup, install, usage and question sections.
