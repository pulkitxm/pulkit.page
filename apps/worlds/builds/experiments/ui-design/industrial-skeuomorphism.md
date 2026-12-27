# Industrial Skeuomorphism

SCHEMATIC is a fictional control system for factory machines. The page looks like a piece of lab equipment: light grey moulded panels, corner screws, vents, glowing status lights and a dark handheld device with a live-looking screen. All the readings on it are sample values.

## How it works

Panels are raised or sunken with pairs of shadows, one dark and one white, stored as CSS variables such as `--shadow-card` and `--shadow-pressed`. The screws are four small radial gradients placed in the corners of a background, so they need no extra markup.

The device in the hero is built from `div` elements. Its screen layers a dashboard, 4px scanlines and a diagonal glare, and the bars, spinner and equaliser run on CSS keyframes. Buttons change to an inset shadow on `pointerdown` and return on release, which sells the press. The radar in the last panel is a rotating conic gradient.

## Details to look for

- Press and hold a button to see it sink into the panel.
- Hover the framed drawing in the hardware section to bring its colour back.
- Open a question: the round plus button goes from raised to pressed and turns 45 degrees.
- Escape closes the mobile drawer, and keyboard focus shows a red ring with a glow.
