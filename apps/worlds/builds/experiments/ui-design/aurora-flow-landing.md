# Aurora Flow Landing

Tide is a fictional focus app that pairs a 50-minute work session with ambient sound. Its landing page is dark navy with teal and coral light, large Fraunces serif headings and a working session dial in the hero. Below that come sections for the session ritual, soundscapes, plans and questions.

## How it works

The hero background is a 2D canvas. It draws four colour bands, each shaped by two added sine waves with its own frequency, speed and height, and blends them with the `lighter` composite mode. The pointer position is eased by 5% each frame, so the bands lean slowly after the cursor.

The dial is an SVG circle whose `strokeDashoffset` follows the time left. A `requestAnimationFrame` loop subtracts real elapsed time from 50 minutes while the session runs, and 60 tick marks are placed with sine and cosine. Framer Motion handles the scroll reveals and staggered lists.

## Details to look for

- Press "Begin the session" and the clock counts down while the glow behind the ring starts to breathe.
- Hover a soundscape card to reveal a small moving waveform.
- Submit a bad email in the last section to see the inline error, then fix it to get the confirmed state.
- With reduced motion on, the canvas draws one still frame and the stats skip their count-up.
