# Hinge

Hinge makes the desktop follow your MacBook's lid. As you close the lid, the screen folds and blurs. Open it and everything comes back. It is purely for fun.

## What it does

- Follows the lid angle live, so a slow tilt gives a slow bend
- Folds and blurs the real desktop, including the menu bar and Dock
- Lets you set your own open position, with 100 degrees as the default
- Tells you if your Mac has no supported lid sensor
- Speaks 17 languages and picks the one your Mac uses

## How it works

The app reads the lid angle from the sensor over HID, in hundredths of a degree where the Mac reports them. A little smoothing fills the gaps between readings.

ScreenCaptureKit supplies the live desktop, and Metal draws the fold at 60 frames per second. The blur mixes three levels and grows with distance from the hinge, so the bottom of the screen stays sharp and the top goes soft. The top edge also narrows a little as the lid closes. An early version tilted the whole picture and left a large black gap above the desktop, so I dropped that approach.

The motion was rebuilt by studying videos of an app called Bendy. The repo has notes on what was measured and what is a visual guess.

## Good to know

You need an Apple silicon MacBook with a lid sensor and macOS 14 or later. It asks for Screen Recording permission, and frames stay in memory on your Mac. This is a prototype and is not notarized. The DMG is on the GitHub releases page. Other contributors, including ReffWu and charlesanim, helped build it. MIT licensed.
