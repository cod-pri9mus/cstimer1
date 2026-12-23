# Mod 1 — Square-1 OBL training in csTimer

OBL (Orient Both Layers) practice uses the regular csTimer timer and the active session. The goal is to restore cube shape with the upper-layer pieces on top and the lower-layer pieces on the bottom. The side colors do not need to be solved.

## Practice a case

1. Choose **Square-1 → OBL** in the scramble menus. OBL appears immediately after PLL.
2. Click the case count to open the filter. Select one case for repeated practice or several for a mixed set. All 185 cases have previews.
3. Open **Tools** and select the scramble image tool to see the current position. The panel under the scramble contains the case name, **AUF**, and **Solution**.
4. Apply the scramble, time the solve as usual, and use **Solution** to reveal or hide the algorithm. Each new scramble hides the answer again.

## How a scramble is generated

[obl_cases.js](src/js/scramble/obl_cases.js) contains the 185 cases adapted from `data/obl/algorithms.json` in Alg Trainer v2.0.0. Each row stores the case ID, display name, original setup, solution, and a pattern used to verify case identity.

[scramble.js](src/js/scramble/scramble.js) locates the Square-1 menu by the internal PLL identifier. This works across translations. [obl.js](src/js/scramble/obl.js) registers `nocache_sqobl` with the existing case filter. The generator skips scramble prefetching so that changing AUF immediately updates the current case.

| AUF setting | Scramble | Solution |
| --- | --- | --- |
| Off (default) | Original setup in its stored orientation | Original algorithm |
| On | Add independent layer turns to the final setup move | Subtract those turns from the first solution move |

Each layer can turn by 0, 3, 6, or −3 units. One unit is 30°, so these are quarter-turn increments that preserve the case and slice boundaries. The 16 possible pairs include the original alignment. csTimer saves the checkbox under `oblAUF` and shows it only during OBL practice.

For example, if the setup ends in `(-1,0)` and the solution starts with `(1,0)`, choosing `(3,-3)` changes those moves to `(2,-3)` and `(-2,3)`. The adjustment cancels before the first slice of the solution.

## Diagrams and saved results

- **Current position.** [tools.js](src/js/tools/tools.js) routes OBL to the standard Square-1 renderer in [image.js](src/js/tools/image.js). It applies the issued scramble to the [SqCubie model](src/js/scramble/scramble_sq1_new.js). For OBL, the default yellow becomes black. Gray outlines (`#737989`) separate all 16 face pieces. Side colors and the regular Square-1 palette stay unchanged.
- **Filter previews.** The trainer draws compact SVG thumbnails from the original setups. It adapts the layer and color logic from Alg Trainer's `colored_snapshot()` and `drawShape()`. A six-unit offset on the upper layer accounts for the different indexing conventions.
- **Sessions.** Each solve uses the existing result format and records the actual scramble, including any alignment adjustment. The session storage and import formats are unchanged. Local and hosted copies use separate browser storage, so use file export and import to transfer results between them.

## Build and verification

Run these commands from the repository root with Node.js 24.2 or later.

```sh
node scripts/build.mjs
node scripts/serve.mjs
```

Open [the local timer](http://localhost:8080/cstimer1/). The build uses the source order in the Makefile and writes a static site to `dist/local`. GitHub Pages serves the trainer without a Python or PHP server. Versioned asset URLs and the [service worker](scripts/pages-worker.js) keep updated scripts separate from older cached copies while supporting offline use.

[verify-obl.mjs](scripts/verify-obl.mjs) independently replays 185 original setups and 2,960 AUF variants. It checks slice legality, case identity, agreement with SqCubie, thumbnail colors, and the OBL goal after each solution.

[check.mjs](scripts/check.mjs) runs those checks in a browser and tests the menu, filter previews, scramble image, AUF persistence, ordinary 3×3 solves, OBL solves, and a session export/import round trip. With `playwright-core` 1.66.1 available and Edge on Windows or Chrome on Linux, run `node scripts/check.mjs` after building. The local test also simulates an upgrade from an older cached page.
