# Grain Gradient Lab

Grainfield is a control desk for one grainy gradient that fills the whole screen. Dark panels with an orange signal colour sit over the shader and let you change its shape, palette and motion. It also includes the code you need to reuse the effect.

## How it works

The background is the `GrainGradient` component from `@paper-design/shaders-react`. All its settings live in one React state object: shape, palette, softness, intensity, noise, scale, rotation and speed. A small typed `set` helper updates one key at a time, and the object feeds straight into the shader's props.

Each fader is a range input whose filled part is drawn by a gradient that reads a `--fill` custom property. A telemetry hook runs on `requestAnimationFrame` and smooths the frame rate by mixing 90% of the old value with 10% of the new one. Freeze sets the shader speed to 0 and stops the clock and frame count too.

## Details to look for

- Try the seven shapes, from Corners and Wave to Truchet and Sphere.
- Swap between five palettes: Ember, Abyss, Spring, Mono and Candy.
- Press Focus to hide the panels and see only the gradient.
- On phones, a Controls button opens the settings panel.
