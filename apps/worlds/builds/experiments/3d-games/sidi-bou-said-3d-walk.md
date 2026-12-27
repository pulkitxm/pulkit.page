# Sidi Bou Said 3D Walk

You start at the bottom of a cobbled street and climb between white walls and blue studded doors to an overlook above the sea. It is a first-person walk through a generated hill town inspired by Sidi Bou Said in Tunisia. The scene has bougainvillea, olive trees, a minaret and small boats out in the gulf.

## How it works

No image or model files are loaded. Plaster, cobbles, stone, doors and leaves are painted onto canvases at startup with seeded random numbers and layered value noise, then used as colour, bump and roughness maps in Three.js. The street follows a `CatmullRomCurve3`, and the buildings, steps, pots and edge walls are placed by their position along it.

Repeated parts such as petals, leaves, window bars and steps go into `InstancedMesh` batches. The sky and sea are custom shaders: the water adds three drifting noise layers, a Fresnel reflection, sun glitter and foam near the cliff. Movement is clamped to the street corridor or the round plaza, so you cannot walk through a wall.

## Details to look for

- Walk with WASD or the arrow keys, hold Shift to run and drag to look around.
- Double-click to lock the pointer for mouse look, and double-click again to release it.
- Press V to fly up to a bird's-eye orbit view, then V again to land where you left off.
- The boats bob and tilt slowly, each on its own phase.
