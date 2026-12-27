# Liquid Metal Foundry

Think of this as a casting console for molten metal. A flowing liquid metal shader sits in the middle, and warm steel-coloured panels around it control the alloy, the shape and the pour. A second set of tabs covers installation, props and usage.

## How it works

The metal is the `LiquidMetal` component from `@paper-design/shaders-react`. It sits inside a wrapper with a 9 second CSS animation that gently changes opacity, scale and rotation, so the whole field seems to breathe. An optional blur is a normal CSS filter on top.

Each alloy preset sets 13 values at once, and touching any control marks the mix as custom. The tint is stored as hue, saturation and lightness, then converted to hex for the native colour picker and back again. The Usage tab builds its code sample from the current values, so what you copy matches what you see.

## Details to look for

- Try the five alloys: Molten Copper, Liquid Chrome, Magma Bloom, Quench Blue and Verdigris.
- Press the random button to roll a new mix.
- Change the shape between circle, metaballs, daisy, diamond and none.
- Reduced motion pauses the breathing loop, and the page says so. The shader itself keeps running.
