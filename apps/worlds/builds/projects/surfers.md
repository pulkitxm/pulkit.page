# Surfers

Surfers is an endless runner that plays in the browser. You are a dock courier with one ship left to catch, running through a container port in heavy rain. The goal was a realistic look in a game that opens from a link.

## What it does

- Runs on three lanes, with jumping, sliding and lane changes
- Lets you run up ramps and along the container roofs
- Moves through four areas: the yard, the quay, a shed and a causeway
- Has driverless carriers that come towards you
- Gives you brass hex nuts to collect, plus a magnet and a helmet that absorbs one crash
- Plays with a keyboard or with swipes

## How it works

The course is built in 60 metre chunks from a seed, so the same seed always gives the same run. Speed climbs at first and then levels off.

A random course could trap the player, so there is a small pilot that looks ahead and plays the game. The tests run it on four different courses and fail if it cannot survive three kilometres on each one.

The picture comes from Three.js with ground reflections, ambient occlusion, bloom and a blur that grows with speed. Phones get fewer raindrops and a lower resolution. Rain, footsteps and crashes are synthesized in the browser with no audio files.

## Good to know

It installs as a web app and caches its files for offline play. Skies, surfaces and small props are from Poly Haven. The courier is built with MPFB and MakeHuman assets, and the running and leaping come from the CMU motion capture database. MIT licensed.
