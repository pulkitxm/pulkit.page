# Flow Field Rings

Coloured rings pulse in the background while the page around them reads like a lab instrument. Red, green and blue accents, scanlines and corner brackets frame live numbers taken from the shader. You can slow it down, speed it up or freeze it.

## How it works

A Three.js fragment shader covers one full-screen quad. It loops over three colour channels and five rings, with a small time shift per channel that pulls the colours apart. Speed and pause are kept in React refs, so changing them never restarts the render loop.

On every frame the component reports its time, frame rate and three channel values, worked out again in JavaScript for the centre of the screen. The page writes those numbers directly into the DOM and sends out a `shader:frame` event. A `ChannelScope` component listens to it, keeps the last 96 samples per channel and draws three small line charts on a 2D canvas.

## Details to look for

- Drag the speed slider from 0 to 3x and watch the readouts follow.
- Press freeze: time stops, but the picture stays on screen.
- Watch the three channel charts, which show on larger screens.
- Keyboard focus is marked with a green outline.
