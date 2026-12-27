# Foundry Circuit Study

Foundry is a fictional browser tool for laying out circuit boards, and this is its product page. Copper traces run across a dark green-black grid behind the headline, and section labels are styled like part numbers on a board. Below the hero it covers features, a four-step workflow, a layer viewer and plans.

## How it works

The hero background is an SVG with eight routed traces. Framer Motion animates each `pathLength` from 0 to 1 over 2.4 seconds with different delays, then square pads pop in and the round vias pulse. A blur filter merged with the original line gives the copper its glow. On pointer move, the whole SVG shifts by a few pixels inside a `requestAnimationFrame` callback.

The layer viewer is one hand-drawn SVG board split into groups for solder mask, copper, holes and silkscreen. Choosing a layer changes a single React state value, and every other group fades to 6% opacity.

## Details to look for

- Click through Assembled, Top copper, Solder mask and Silkscreen to take the board apart.
- Move the pointer over the hero and the traces drift with it.
- Submit an empty or broken email in the last section to get a specific error for each case.
- Reduced motion shows the traces already drawn and turns off the pointer drift.
