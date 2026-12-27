# Terminal CLI Control Deck

Picture a server dashboard that never left the terminal. This one belongs to a fictional company called ACME, and it shows sample telemetry, a node list, a rolling log and a working prompt in green and amber on black. Every panel is a square text window, and the meters are drawn with plain characters.

## How it works

The page is built from a small set of React components: windows, bracket buttons, prompts, meters and a typewriter. `AsciiBar` turns a percentage into 24 characters and changes from green to amber at 75 and to red at 90. The log hook adds a random sample line every 1.7 seconds, keeps the last nine and pauses while the tab is hidden.

The console splits what you type into a command and arguments, then a `switch` returns the matching lines. Output is capped at 40 rows. The old-screen look is a fixed overlay with scanlines, a moving light band and a vignette, all made with CSS gradients.

## Details to look for

- Type `help`, `status`, `scan`, `whoami` or `deploy prod`, or use the shortcut buttons under the prompt.
- An unknown command prints a shell-style error, and `clear` empties the buffer.
- In the access panel, a key like `acme-1337` with a callsign enables the button.
- Reduced motion cuts the flicker, scan and blink animations to a single instant pass.
