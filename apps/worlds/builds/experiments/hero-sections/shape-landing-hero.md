# Geometric Hero Study

Long glass-like pills drift across a near-black screen behind a two-line headline. The page is a small demo site for that one hero component: you see it full size first, then you can edit its text in a playground below. Indigo, rose, violet, amber and cyan tints keep the shapes apart.

## How it works

Each of the five shapes is two nested `motion.div` elements. The outer one drops in from 150px above and turns the last 15 degrees into place. The inner one floats up and down by 15px on a 12 second loop, so the entrance and the idle motion never fight over the same transform.

The playground keeps three strings in React state: `badge`, `title1` and `title2`. They feed the inputs, a generated code snippet and a second copy of the hero, which is laid out at 1100 by 760 pixels and scaled down to fit its frame. Its `key` is built from the three strings, so each edit replays the entrance.

## Details to look for

- Type in the playground fields and watch the preview and the code sample change together.
- Copy a setup command and the icon turns into a green tick for a moment and a half.
- The nav bar gains a dark, blurred background after you scroll 24 pixels.
- On small screens the links move into a menu, and shape motion respects the reduced motion setting.
