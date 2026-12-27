# Vertical CLIp Text Slide

The words "Motion in every letter" are the whole show in this type study. It drops the huge headline into place one letter at a time, on a near-black background with a small orange accent. A caption bar at the bottom states the easing curve and the delay used.

## How it works

The script splits each line into letters. Every letter goes inside its own `clip` span with `overflow: hidden`, and gets an index in a `--i` variable. The letter starts at `translateY(-110%)` with a 6px blur, then drops into view while the blur clears. Its delay is the index times 70ms, so the headline pours in from left to right.

The script also works out when the last letter lands and uses that to time the line of text below. After a 2.2 second hold it plays again. To restart the CSS animation it removes the `play` class, reads `offsetWidth` to force a reflow, and adds the class back.

## Details to look for

- Press Replay to restart the sequence at any time.
- Watch the letter edges: each one is cut off by its own column as it falls.
- The headline scales with the window through `clamp()`.
- With reduced motion on, the text is shown in place and does not loop.
