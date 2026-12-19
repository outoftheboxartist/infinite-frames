# Three Paths Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "Three paths" picture to Scanimation Box: a 16:9 window whose square-hole grid barrier plays evolution (→), the hand (↕) and the hidden eye (↗) from one ember.

**Architecture:** Everything stays in the single file `scanimation/index.html`. A grid barrier mode works alongside the slit code: a pose is a pair (i, j) on a G×G grid. Pure functions are exposed on `window.__sb` so a Playwright script can test them.

**Tech Stack:** Vanilla JS and Canvas 2D. Tests use Node with the preinstalled Playwright and Chromium.

**Spec:** `docs/superpowers/specs/2026-12-12-three-paths-design.md`

## Global Constraints

- G is odd, and only 5, 7 or 9. The default is 7. The centre is c = (G−1)/2.
- Defaults when "Three paths" is picked: window 16 × 9 in, 6 cells/in, gap 0.1875 in, background #0b0b0c, grid #000000.
- Ice blue #9fd8ff (open hand). Deep red #8a1218 (fist). The ember is amber.
- Straight on (0°, 0°), the visible pose is (c, c). Tilting right increases i. Tilting up moves toward j = 0, the top row, where the hand is open.
- Exactly one diagonal pose (c+k, c−k) has the lid shut: k = G−2−c when that is ≥ 1, else k = G−1−c.
- Poses off the middle row, the middle column and the ↗ diagonal are background color only.
- The other picture modes (Butterfly, My own frames) and slit printing keep working.

## Review Focus

- Switching from Three paths back to Butterfly restores slit mode, and its print has slits, not holes. Task 3 tests it.
- Tilting past the end of a path wraps around to the far pose and doesn't throw. Task 1 tests ±30°.
- Changing G with an image already drawn clears the stale preview frames. Task 3 tests that the preview at 0° shows the ember after G changes 7→5.
- In grayscale, the fist pose stays darker than the open-hand pose. Task 2 tests luminance.
- A grid hole under 2 printer pixels shows the existing warning. Task 3 tests 9 poses at 40 cells/in and 200 dpi.

---

### Task 1: Grid optics

**Files:**
- Modify: `scanimation/index.html`
- Create: `scanimation/tests/run.js` (launches Chromium, opens the file, runs `tests/*.test.js` in the page, prints PASS or FAIL, exits 1 on any FAIL)
- Test: `scanimation/tests/optics.test.js`

**Interfaces:**
- Produces: `S.art==='paths'`, `S.G`, `S.bg`, `S.grid`
- Produces: `gridPoseAt(u:number, v:number, G:number) -> [i,j]`, where u and v are the shifts in cell units
- Produces: `visiblePose(angX:number, angY:number) -> [i,j]`
- Produces: `pixelMaps` returns `pose` as `i + j*G` in grid mode, and `open` is 1 only where both frac(x/P) and frac(y/P) are < 1/G
- Produces: `window.__sb = {S, gridPoseAt, visiblePose, pixelMaps, drawPose, pathOf, eyeShutK, changed, setArt}`

- [ ] **Step 1:** Write tests:
  - `visiblePose(0,0)` deep-equals `[c,c]` for G = 5, 7 and 9.
  - A small positive angX gives i = c+1, j = c.
  - A small positive angY gives j = c−1.
  - `visiblePose(30,30)` and `visiblePose(-30,-30)` return integers in [0, G).
  - The fraction of `open` pixels on a 600×600 map is within ±10% of 1/G².
- [ ] **Step 2:** Run `node scanimation/tests/run.js`. Expected: FAIL (`__sb` is undefined).
- [ ] **Step 3:** Implement. The shift per axis is gap·tanθ/pitch. Index = (floor(frac(shift)·G) + c) mod G. The y index uses −shift, so tilting up gives a smaller j. `pixelMaps` uses the same formula over the stretched pitch, on both x and y.
- [ ] **Step 4:** Run the tests. Expected: all PASS.
- [ ] **Step 5:** Commit: "Scanimation: grid barrier optics for 2D pose grids".

### Task 2: The three paths art

**Files:**
- Modify: `scanimation/index.html`
- Test: `scanimation/tests/art.test.js`

**Interfaces:**
- Consumes: `S.G`, `S.bg`
- Produces: `pathOf(i,j,G) -> 'centre'|'evo'|'hand'|'eye'|'none'`
- Produces: `eyeShutK(G) -> number`
- Produces: `drawPose(x:CanvasRenderingContext2D, i, j, G, W, H)`. `drawFrame` calls it when `S.art==='paths'` (frame index f = i + j·G).

- [ ] **Step 1:** Write tests:
  - `pathOf(0,0,7)==='none'`, `pathOf(6,3,7)==='evo'`, `pathOf(3,0,7)==='hand'`, `pathOf(5,1,7)==='eye'`, `pathOf(3,3,7)==='centre'`.
  - `eyeShutK(7)===2`, `eyeShutK(5)===1`, `eyeShutK(9)===3`.
  - A 'none' pose drawn at 160×90 is a single color equal to `S.bg`.
  - The mean luminance of pose (c, G−1) (fist) is lower than that of (c, 0) (open hand).
  - Each 'evo' pose has a pixel near the ember's position that is amber-ish (R > 180, G between 80 and 200, B < 120).
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement the forms with Path2D, as the spec describes:
  - Ember: core plus two glow rings.
  - Evolution: the spark rolls along y ≈ 0.8H, with x mapped from i. Left of centre it cools. To the right it becomes a cell, then a fish, then a butterfly lifting (higher y at i = G−1).
  - Hand: from the top it is an open palm under the ember. From the bottom it closes into a fist, step by step, with red glow between the fingers.
  - Eye: a hand arc at the top and a butterfly wing at the right frame an almond shape, with an amber iris and the ember as pupil. The lid is shut when k === eyeShutK(G).
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit: "Scanimation: Three paths art (evolution, hand, eye)".

### Task 3: Controls, preview and print

**Files:**
- Modify: `scanimation/index.html`
- Test: `scanimation/tests/ui.test.js`

**Interfaces:**
- Consumes: everything above
- Produces: an art segment button `data-a="paths"`, plus `#pathOpts` holding `#G` (select 5/7/9), `#bg` and `#gridC` (color inputs)

- [ ] **Step 1:** Write tests:
  - Clicking the paths button sets winW=16, winH=9, lpi=6, G=7.
  - `#oneOpts`, `#multiOpts` and `#modeSeg` are hidden.
  - Building a front test patch gives a hole share within ±10% of 1/49, and opaque pixels are in `S.grid`.
  - After changing G to 5, the preview's centre pixel at 0° is amber-ish.
  - Clicking Butterfly brings back slit mode, and the front-film open share is about 1/N.
  - With 9 poses, 40 cells/in and 200 dpi, `#status` mentions "under 2 printer pixels".
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement:
  - Controls and their wiring.
  - The preview uses `visiblePose`. The barrier darkening is tinted with the grid color, at alpha min(.85, (1 − 1/G²)·.62).
  - The readout gains "light through" as 1/G² in %, and "per pose" uses the hole width.
  - Front print pixels use the grid color. The text on the marks names the grid.
  - The rock loop rocks both axes.
  - The header copy mentions the three paths.
- [ ] **Step 4:** Run the tests. Expected: PASS. Also screenshot the preview at (0,0), (+tilt,0), (0,+tilt) and the shut-eye diagonal, and check them by eye.
- [ ] **Step 5:** Commit and push to `claude/sleepy-franklin-bivqva`.
