# Simulator realism upgrade — both simulators

Goal: a big visual and physics step up in the Scenario Simulator and the World Flight Simulator, delivered in phases so each one can be checked before the next.

## Phase 1 — Detailed physics (Scenario Simulator)
- Full 6-degree-of-freedom feel: real pitch, roll and yaw rates with control-surface authority that grows with airspeed.
- Adverse yaw, rudder coordination and slip ball that reacts properly; P-factor and torque on takeoff for prop planes.
- Stalls that break with a wing drop, and spins when uncoordinated.
- Crosswind and gusts that push the plane on approach and on the runway; weathervaning on the ground.
- Gear model with tire friction, brake fade, nose-wheel shimmy and bounce on hard landings.
- Weight and balance: fuel burn shifts handling; heavier planes float less.
- Engine detail: mixture, carb ice, prop RPM, jet spool-up delay.

## Phase 2 — Detailed cockpits (both simulators)
- Per-aircraft cockpit types: classic six-pack GA, glass cockpit GA, airliner, fighter, warbird.
- 3D panel with working round gauges (airspeed, attitude, altimeter, turn coordinator, heading, VSI), switches, levers, flap and gear handles that move.
- Seats, side windows, door frames, sun visors, overhead panel in airliners, HUD in fighters.
- Instrument lighting at night.

## Phase 3 — Airports: taxiways, gates, grass
- Painted runways: numbers, threshold bars, centerline, touchdown zone and aiming point markings, edge lights, approach lights and PAPI.
- Taxiways with yellow centerlines, hold-short lines, blue edge lights and sign boards.
- Aprons and terminals with jet bridges and numbered gates; parked aircraft at gates; ground vehicles.
- Grass: textured fields with blade detail near the camera, mown strips beside runways, color variation.

## Phase 4 — Buildings, roads and ground
- Buildings: varied shapes (towers, offices, houses with pitched roofs, warehouses), facade textures, roof equipment, lit windows at night.
- Roads: highways, streets and intersections with lane markings, streetlights at night, moving cars.
- Ground: blended terrain textures (fields, farmland patchwork, forest, rock, water with reflections), less tiling, shadows.

## Phase 5 — More planes
- Add around 8 more aircraft across both simulators (for example: Piper Archer, Diamond DA42, King Air 90, Citation CJ4, A320, 737-800, Spitfire, F/A-18), each with its own performance numbers and cockpit type.

## Phase 6 — Polish and checks
- Graphics quality setting (Low / Medium / High) so slower computers stay smooth.
- Browser checks in every view and time of day; landing rating and crash effects still working.

## Technical details
- Scenario Simulator: physics in src/sim/engine.ts (new rotational dynamics, gear/brake model, tests in src/sim/*.test.ts); cockpits in src/components/sim/CockpitInterior3D.ts split per cockpit type; airport/buildings/roads/grass in src/components/sim/Scenery3D.ts using instanced meshes and procedural canvas textures; aircraft in src/lib/data/aircraft-perf.ts and fg-aircraft.ts.
- World Flight Simulator: flightsim/src/scenery/* (airport markings, taxiways, gates, roads, buildings), flightsim/src/ui/CockpitFrame.tsx, flightsim/src/aircraft/catalog.ts; rebuild into public/sim after changes.
- Use only existing free 3D models; where none exist, build shapes in code.
- Quality setting stored per device.

## Limits to know
- Browser simulators cannot match desktop sims like MSFS; the goal is a clear, large improvement, not literal perfection.
- Frame rate on real hardware can't be measured here.
