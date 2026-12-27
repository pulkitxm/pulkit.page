# Sher Tasveer

Sher Tasveer is a small web app for cricket fans. The name comes from the Hindi for "a picture with the lion". You pick one of the ten IPL teams, upload a photo, and it places you on the team's template image.

## What it does

- Lists the teams, sorted by how many pictures fans have made for each
- Takes a photo by drag and drop or from a file picker
- Lets you change size, position, rotation and transparency with sliders
- Updates the picture as you move the sliders
- Downloads the result as a PNG, shares it or copies it to the clipboard
- Has light and dark themes

## How it works

The picture is made in your browser. The app draws the template and your photo on a canvas at three times the template size, then exports a PNG. Your photo is never sent to the server.

The server only counts. Each time someone makes a picture, a server action adds one to that team's row in Postgres. The home page reads the counts every five seconds and sorts the teams again, so it works like a live scoreboard.

There is one small trick in the code. The first render waits five seconds on purpose, so it feels like real work is going on.

## Good to know

This is a small project. All ten teams still share one template image, and the public deployment is offline. You can run it yourself with a Postgres database.
