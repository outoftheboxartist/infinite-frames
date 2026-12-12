# Three Paths — design

A new picture for Scanimation Box (`scanimation/index.html`): a 16:9 "TV" window with one amber ember at its heart. Tilt the box and the ember leads you down one of three paths.

## Intent

One life, seen three ways. The ember is the thing your eye follows whichever way you move.

- **Left → right · Evolution.** The spark rolls along the bottom of the window and becomes a cell, then a fish treading water, then a butterfly that lifts off. The ember's pulse (core plus glow rings) stays visible in every form.
- **Up ↕ down · Good and evil.** The same hand cradles the spark at one end (open, ice blue) and closes around it at the other (fist, deep red). The gesture carries the meaning even in grayscale, so the red is kept darker than the blue, and the shapes differ.
- **Diagonal ↗ · The surprise.** Between the hand and the butterfly, an eye forms. The ember is its pupil. The eye blinks exactly once along that path. There's no autoplay: the viewer has to find the blink.

## Goals, non-goals, anti-goals

- Goals: a printable back layer and front grid film at exact size. A two-axis tilt preview that shows what the eye sees. Background color and grid color controls.
- Non-goals: a real TV as the back layer (the 16:9 shape only). Animation over time inside a pose.
- Anti-goals: paths bleeding into each other (overlap is only for the eye). Colour alone carrying good and evil. An autoplaying blink.

## Approaches

1. **Slit zones (current tool):** each zone answers one tilt direction. Rejected: the three paths share one ember at the centre, so they must share the same area.
2. **Square-hole grid with a 2D pose grid (chosen):** the front film is a black grid with one small square hole per cell. The back cell holds G×G poses. Side-to-side tilt moves along the columns, up-and-down along the rows, and a diagonal tilt moves along the diagonal. Cost: only 1/G² of the light gets through, so it needs a strong backlight.
3. **Separate boxes per path:** loses the single shared ember.

## Design

- **Pose grid.** G×G, odd, default 7 (allowed 5, 7, 9). Centre c = (G−1)/2. Straight on, you see pose (c, c): the bare ember. Tilting past the end of a path wraps around, as in the slit tool.
- **Middle row (evolution).** Moving right from the centre: spark → cell → fish → butterfly lifting off. Moving left: the spark rolls back toward the left edge and cools to a faint coal. The ember's x position tracks the column, near the bottom of the window.
- **Middle column (hand).** Moving up: an open hand, palm up, in ice blue (#9fd8ff), rises under the ember and cradles it. Moving down: the hand closes step by step into a fist in deep red (#8a1218), with the ember's glow leaking between the fingers.
- **↗ diagonal (eye).** Poses (c+k, c−k), k ≥ 1: a faint hand at the top and the butterfly at the right, with the almond space between them forming an eye. The iris is amber, and the ember is the pupil. Exactly one diagonal pose shows the lid shut (k = G−1−c−1 when there's room, otherwise the last pose).
- **Every other pose:** background color only, which gives the breathing room.
- **Defaults when "Three paths" is picked:** window 16 × 9 in, 6 grid cells per inch, 3/16 in gap. Background matte black (#0b0b0c), grid black (#000000).
- **Front film:** opaque in grid color everywhere except where frac(x/P) < 1/G and frac(y/P) < 1/G.
- **Back layer:** each pixel shows the pose given by its position inside the stretched cell, offset so that the centre pose shows at 0°.
- **Preview:** pick the pose from both tilt angles (shift = gap·tanθ / pitch on each axis). Darken by the barrier, tinted with the grid color, and mark the readout with the light share (1/G²).
- **Controls shown in this mode:** grid size (poses per side), background color and grid color. The slit-angle and zone controls are hidden.

## Left to the builder

The exact drawing of each form, as long as it fits the rules above.
