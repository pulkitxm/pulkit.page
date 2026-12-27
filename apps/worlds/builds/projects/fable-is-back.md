# fable is back

This is a recreation of the [Fable 5 announcement animation](https://x.com/claudeai/status/2072402636813607381), built with Remotion. A pixel pig walks in, climbs a ladder and headbutts the letters of FABLE 5 onto a sign. The whole thing is a React scene, so it renders from code and not from a video editor.

## What it does

- Plays the whole scene as a square 1080 by 1080 video at 24 frames per second
- Knocks the 5 crooked, then has the pig fix it
- Brings in a bird that stops by to watch
- Lights up the sign before the pig tumbles off
- Previews in Remotion Studio and renders to an MP4

## How it works

The project splits into two halves. The pig and the bird come from the source video. Their shapes and movement were extracted frame by frame into data files, as small grids of cells. That way the poses, timing and paths match the original.

Everything else is drawn by code in one scene file. The dotted billboard is a halftone pattern worked out from the distance to a rounded rectangle. The letters are small bitmaps traced from the original. Any randomness comes from a function of the cell position, so each frame looks the same on every render.

## Good to know

The design and the characters belong to the original announcement. This is a recreation, and the source post is linked above. To try it, run `npm install` and then `npx remotion studio`.
