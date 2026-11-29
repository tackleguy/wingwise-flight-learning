# Notes: FlightGear physics and the fifteen-aircraft hangar (November 2026)

## What was built
- **Physics engine from FlightGear.** `jsbsim/build-flightgear.sh` compiles FlightGear 2024.2's own
  copy of JSBSim (`flightgear/src/FDM/JSBSim`) to WebAssembly with the SimGear helper subset of
  JSBSim 1.1.14, the SkyReady bridge (`jsbsim/wrapper.cpp`) and the aircraft's data files.
- **Ten aircraft** (`src/aircraft/catalog.ts`): Cessna 172P (tuned, unchanged code path), Cessna 182,
  Piper PA-28, Piper J-3 Cub, Cessna 310, DHC-6 Twin Otter, P-51D Mustang, Airbus A320, F-16,
  T-6 Texan II. Picker on the start screen (`?aircraft=<id>` also works), remembered in settings.
  **Five more** were added later the same month (Boeing 737, Boeing 747-400, Boeing B-17G, F-15C,
  Fokker 100) — see "Second batch" below.
- **FlightGear 3D models** (`public/models/fg/`, converter in `scripts/fg-aircraft/`) shown in the
  outside views; the cockpit view shows the instrument panel with the outside world above it.
- Generalised for any aircraft: centre-of-gravity height, flap notches and lever, gear lever (G),
  stall angle, ground-strike checks (by contact-point name), airspeed dial range, engine gauge
  (rpm for pistons; N1 / Ng percent for jets and turboprops), airspeed calibration (Cessna only),
  vacuum for the gyros (engine-driven on the piston aircraft, always available with the turbines
  running), chase-camera distance and the pilot's eye point, the ground shadow's size.

## Decisions and why
- FlightGear itself cannot run in a browser (see DECISIONS.md, "FlightGear"). Its physics engine can.
- JSBSim's own aircraft files, not FlightGear's versions: FlightGear's c172p and friends depend on
  FlightGear's Nasal scripts and property tree (e.g. two engines selected by a script, damage and
  ice systems) and do not work in JSBSim alone.
- Governed (constant-speed) propellers are held at fixed pitch during JSBSim's instant engine start
  and trim (`wrapper.cpp` `holdPropellers`): those routines step the engine in half-second steps,
  at which the governor (pitch change = rpm error × time step) overshoots and stalls the engine.
- Engines that still do not start instantly are started with the starter behind the scenes (the
  P-51D needs this); aircraft JSBSim cannot trim (the P-51D, whose throttle is a manifold-pressure
  regulator that needs time to act) are flown level for 8 s behind the scenes instead.
- FlightGear-only inputs (the P-51D reads `/engines/engine/mp-inhg` and
  `/controls/engines/engine/throttle`, which FlightGear copies every frame) are copied by the
  adapter every physics step (`fgMirror`).
- Take-off trim for the P-51D (0.3), F-16 (0.3) and A320 (0.6): the take-off test showed lift-off
  speeds far too high without it.

## Verified (commands and results)
- `npx vitest run` in `flightsim/`: 405 of 408 pass. The 3 failures (compass acceleration error,
  inclinometer, attitude-indicator tumble) failed in the same way before this work, with the old engine.
- `tests/aircraft/hangar.test.ts` (40 tests): every aircraft stands still on the runway with the
  engine running, takes off and climbs above 150 ft with a simple test pilot, raises its gear (where
  it has retractable gear), flies 30 s hands-off after an "in the air" start (less than 1,500 ft
  height change), and starts on short final.
- Measured with that test pilot (lift-off speed, KCAS): C172 70, C182 72, PA-28 80, Cub 43, C310 100,
  Twin Otter 98, P-51D about 119 (with take-off trim), A320 about 186, F-16 about 200, T-6 132.
- Headless Chrome (`scripts/shot.cjs`): for each of the ten aircraft picked it, pressed Fly,
  checked engine running, the FlightGear model loaded and no console errors; looked at the
  screenshots (chase view, and the cockpit view of the Cessna and A320). Also loaded the built copy
  from the main site's `public/sim/` folder.

## Known limitations — what is still unrealistic
- Only the Cessna 172P is tuned and checked against a handbook. The others fly as JSBSim's authors
  made them: the A320 and F-16 need far more speed to lift off than the real aircraft; the P-51D's
  hands-off flight after an air start drifts (about +600 ft in 30 s).
- The instrument panel is the Cessna 172's six-pack and engine gauges for every aircraft (with the
  airspeed dial stretched and the engine gauge in percent for turbines). Fuel, oil and EGT gauges
  show the first engine / first two tanks only; jet and turboprop oil gauges read zero.
- The explanation cards' teaching text describes the Cessna 172; for the others a note says so and
  the live reading uses their numbers.
- One throttle for all engines (no asymmetric thrust, no engine-failure training on the twins).
  Mixture, carburettor heat and propeller levers are the Cessna's; the propeller lever is kept full
  forward on governed propellers; turbines use the mixture lever as the fuel cut-off.
- No cockpit interiors in the FlightGear models; light positions are estimated from the model size;
  retractable gear (with its doors) simply disappears when fully up, leaving the open wheel bays
  visible (no folding animation); wheels do not steer.
- Model vs flight-model mismatches (the models are aligned on the main wheels): the FlightGear PA-28
  is a tapered-wing Warrior, 17 % wider than JSBSim's Cherokee 180; JSBSim's T-6 has a very
  different gear layout from the model (its nose wheel is 1.25 m apart); the old, simple FlightGear
  Cessna 310 model's nose wheel is 44 cm off. Split flaps/elevators (A320, T-6) and Fowler flaps
  (Cessnas, A320) are moved as one part, so their in-between positions are approximate.
- The FlightGear Cessna 310 folder names no author and has no licence file (FGAddon as a whole is
  GPL); see public/models/fg/CREDITS.md.
- Lessons/training (when added) should stay on the Cessna 172P.

## Shared-file changes
`core/types.ts` (ControlState.gearDown; SimState.n1Pct, gearPosNorm; Settings.aircraft),
`core/defaults.ts`, `core/sim.ts` (sim.aircraft / setAircraft, CG height, strikes, stall angle),
`core/spawn.ts` (speeds and flaps per aircraft), `physics/jsbsim.ts` (createOther / setInputsOther),
`instruments/*` (calibration, needle stop, vacuum), `panel/*` (airspeed dial, engine gauge, flap
lever, explanations), `views/*` (model per aircraft, cameras), `ui/App.tsx` (picker), `dev/basic.ts`
(G key, flap notches).

## Ideas not done
- Per-aircraft instrument panels (glass cockpit for the A320/F-16, twin-engine gauges).
- Separate throttles per engine, engine failures on the twins.
- Retuning the A320 and F-16 take-off behaviour against published figures.

## Second batch: five more aircraft (late November 2026)

Added: **Boeing 737** (`b738`: JSBSim `737` + FGAddon `737-800`), **Boeing 747-400** (`B747`: JSBSim
`B747` + FGAddon `747-400`), **Boeing B-17G Flying Fortress** (`B17`: JSBSim `B17` + FGAddon `B-17`),
**McDonnell Douglas F-15C Eagle** (`f15`: JSBSim `f15` + FGAddon `F-15`, set `f15c-set.xml`) and
**Fokker 100** (`fokker100`: JSBSim `fokker100` + FGAddon `fokker100`). None of the preferred five had
to be swapped for a fallback. (Fallbacks tried on the way, raw flight-model check only: T-38 and A-4
take off and fly as they are; C-130, L-410 and Fokker 50 did not work out of the box.)

### How (repeatable)
1. Copy the aircraft and engine files from the JSBSim 1.1.14 source package
   (`jsbsim/aircraft/<name>/`, `jsbsim/engine/`), rebuild with `jsbsim/build-flightgear.sh`
   (the compiled library is reused; only the data package and the link change, about a minute).
2. Load each one in Node with the built module, start the engines, roll, take off, trim in the air;
   then through the real `Sim` (as `tests/aircraft/hangar.test.ts` does) to measure the settled CG height,
   lift-off speed, hands-off drift, short-final start. Fix only what is plainly broken (below).
3. Catalog entry (`src/aircraft/catalog.ts`): measured `cgHeightFt`, `groundStartAglFt` (longest leg +
   0.3 ft), flap notches, strikes by JSBSim gear unit, take-off flaps/trim, realism text with the
   measured lift-off speed.
4. 3D model: config in `scripts/fg-aircraft/aircraft_config.py`, `fetch.py`, `convert.py --inspect`,
   `convert.py` (all models), `view.cjs <ids>` with the default views and `--views=parts`; fix the
   config until hinges check OK and the crash pieces look right.
5. Browser: pick it, Fly, engine running, model loaded, no console errors (headless Chrome, `scripts/shot.cjs`).

### Fixes to the JSBSim files (all in `jsbsim/CHANGES.md`, originals in `jsbsim/upstream/`)
- 737: two network-socket `<input>`s commented out (the simulator hung with them); a table that
  turns its flap lever position into degrees (output only).
- 747: nose-gear spring 22,000 → 120,000 lb/ft (it was squeezed 4.9 ft and the 747 stood 2.4° nose-down).
- B-17: tail-wheel steering sign (it ground-looped on every take-off: the wheel steered the wrong way);
  the CSV data log switched off; a supercharger for its R-1820-97 engines (they gave ~500 of 1,200 hp
  at sea level and the B-17 could not take off).
- Fokker 100: empty CG put back to the value the file itself keeps in a comment (with 719.81 in the
  loaded aircraft was unstable in pitch — static margin measured at −1 % of the chord; now +12 %);
  wing-tip contacts at half the wingspan instead of the whole wingspan; the FlightGear-only pushback
  properties declared (JSBSim stopped with "No node found" without them).
- F-15: unchanged.

### Code changes (shared files)
- `src/aircraft/catalog.ts`: the five entries; `AircraftId`; optional `flapCmdNorm` (the flight
  model's flap command per lever notch, for the 737 whose flap input is a lever position) and
  `takeoffFlapIndex`; `flapCommandNorm(ac, index)`.
- `src/core/sim.ts`: the flap command comes from `flapCommandNorm` (same result for every other aircraft).
- `tests/aircraft/hangar.test.ts`: take-off flap notch from `takeoffFlapIndex` (was "A320 → 1"), pitch
  target 10° for every jet (was "A320 or F-16"), up to 180 s for the take-off (was 120 s; the B-17).
- `src/ui/App.tsx`: tagline "fifteen aircraft … to a Boeing 747".
- `scripts/fg-aircraft/convert.py`: crash-split overrides `wingBand` and `podMinX` (strongly swept
  wings and inner engines of four-engine aircraft; see the converter README); `view.cjs` lists all 15.

### Decisions
- The 737's id stays `b738` (the FlightGear 737-800 model file): the Scenario Simulator on the main site
  loads `/sim/models/fg/b738.glb`. Moving it from `EXTRA` to `ORDER` changes its origin from the
  bounding-box centre to the JSBSim CG (and removes it from `extra.json`); the Scenario Simulator
  measures the model from its bounding box, so it is not affected. The JSBSim 737 is a 737 "Classic"
  (28.9 m span, 12.4 m wheelbase); the 737-800 model is longer and wider (nose wheel 3.3 m ahead of the
  JSBSim nose contact, span +24 %). FGAddon also has a 737-300 model that would match the flight model
  better (not used: the owner's choice was the existing 737-800 model).
- Take-off trim, as for the A320: 737 0.6, F-15 0.6, Fokker 100 0.3 (the test showed lift-off speeds far
  too high without it; the 747 is not helped by trim and has none).
- Short-final starts: the 747 and Fokker 100 start with flaps 15. With full flap JSBSim's trim fails
  (747: so much flap lift that it flies nose-down; Fokker: idle thrust too high for a 3° glide with the
  gear up — the simulator starts final with the gear up for every retractable-gear aircraft).
- F-15: the two rudders are static (the view turns one node per control surface; two rudders on separate
  fins cannot share one hinge without the second one swinging round the first). Its twin fins stay with
  the fuselage in the crash pieces. The canopy frame is kept although FlightGear gives it an interior effect.
- B-17: the detailed engine cylinders (650,000 triangles, drawn by FlightGear together with the simple
  engines) are left out; the model is ~100,000 triangles.

### Verified (commands and results)
- `tests/aircraft/hangar.test.ts`: 60 of 60 pass (fifteen aircraft × four tests).
- Measured with the hangar test pilot (lift-off speed, KCAS): Boeing 737 about 161 (flaps 5, trim 0.6;
  a real 737 about 145), Boeing 747 about 169 (flaps 15; a real one this light about 150), B-17 about 101
  (flaps 15, after about 82 s on the runway; a real one about 40 s), F-15 about 186 (trim 0.6; a real one
  about 140–150), Fokker 100 about 150 (flaps 8, trim 0.3; a real one about 135).
- Hands-off 30 s after an "in the air" start (height change): 737 +173 ft, 747 +160 ft, B-17 +22 ft,
  F-15 −14 ft, Fokker 100 +142 ft. Settled CG heights 3.69 / 14.29 / 7.56 / 7.0 / 7.31 ft; the 747 now
  stands level (−0.2°), the B-17 rests 6.3° nose-up on its tail wheel.
- Model checks (`view.cjs`): hinge directions OK for all moving parts of the five; crash pieces looked
  at in the parts views (737 and 747: engines with the wings after the overrides; B-17: inner nacelles with
  the wings).
- Headless Chrome: each of the five picked, Fly, engine running, FlightGear model loaded, no console
  errors; the picker with 15 aircraft at 1280×800 (3 rows of 5) and 390×844 (2 columns) looks fine.

### Still unrealistic (new aircraft)
- B-17: its propeller model gives roughly half the real thrust at take-off speeds — about 80 s and a very
  long runway to lift off, slow climb; the rudder command is clipped to 35 % in its control system; the
  engines idle at about 1,400 rpm; the supercharger is rated at sea level (the real turbo holds take-off
  pressure to 25,000 ft).
- 737, 747, F-15, Fokker 100 lift off 15–45 kt faster than the real aircraft (see above). The JSBSim 747
  has its CG 19 ft ahead of the main gear; its full flap gives too much lift.
- 737: 3D model and flight model are different 737 versions (see Decisions). F-15: no flaps in the flight
  model, rudders static. Fokker 100: old, simple 3D model (6,500 triangles).
- As for the first ten: one throttle for all engines (four on the 747 and B-17), the Cessna's panel,
  no autopilots or flight-management systems.
