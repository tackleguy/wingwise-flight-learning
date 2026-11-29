# Changes to the JSBSim aircraft data

All aircraft files come from JSBSim's aircraft collection (the JSBSim 1.1.14 source package,
https://pypi.org/project/JSBSim/1.1.14/, which is also the release closest to FlightGear 2024.2's
copy of JSBSim). Unmodified originals of every changed file are in `upstream/`.

## Cessna 172P (`aircraft/c172p/c172p.xml`, `engine/eng_io320.xml`, `engine/prop_75in2f.xml`)

Tuned by this project against the Cessna 172P handbook — generated from `tools/c172p.template.xml`
by `tools/gen_model.py`; see `../docs/PHYSICS-VALIDATION.md` for what was changed and how it compares.

## Cessna 182 (`aircraft/c182/c182.xml`) and Piper PA-28 (`aircraft/pa28/pa28.xml`)

- `LEFT_MAIN` and `RIGHT_MAIN` gear contacts: `<max_steer>` changed from `360.0` (free-castering
  main wheels, which make the aircraft spin round on the ground) to `0.0`. Marked in the files with
  a comment. (The main SkyReady site made the same fix to its own copy of the PA-28.)

## Boeing 737 (`aircraft/737/737.xml`)

- The two network inputs at the end of the file (`<input port="5137"/>`, a telnet console, and
  `<input port="5139" type="QTJSBSIM">`) are commented out: they cannot work in a browser, and with
  them in place the simulator hung.
- Added one output-only component, `fcs/flap-angle-deg`: this file gives the flap position only as a
  lever position 0..1 (`fcs/flap-pos-norm`, eight equal steps for the 737's flaps 1, 2, 5, 10, 15, 25,
  30 and 40); the new table turns it into degrees (`fcs/flap-pos-deg`) for the cockpit flap gauge and
  the 3D model. The aerodynamics do not read it and are unchanged. (The simulator sends the lever
  position for each notch: `flapCmdNorm` in `src/aircraft/catalog.ts`.)

## Boeing 747 (`aircraft/B747/B747.xml`)

- `NOSE_LG` `<spring_coeff>` changed from `22000` to `120000` LBS/FT. The nose leg carries about
  108,000 lb (the centre of gravity is 19 ft ahead of the main gear in this file), so the original
  spring was squeezed 4.9 ft and the 747 stood 2.4 degrees nose-down; now it stands level.

## Boeing B-17G (`aircraft/B17/B17.xml`, `engine/R-1820-97.xml`)

- `TAIL` `<max_steer>` changed from `5.00` to `-5.00`: a positive angle steers a tail wheel the wrong
  way (the other tailwheel aircraft in this collection, J3Cub and p51d, use negative angles). With
  `5.00` the aircraft turned away from the rudder and ground-looped on every take-off.
- The data log at the end of the file (`<output name="JSBoutB17.csv" type="CSV" rate="120">`) is
  commented out: in the browser it would only fill the memory.
- `R-1820-97.xml` (used only by the B-17): added a single-speed supercharger (`<numboostspeeds>`,
  `<ratedboost1>` 7.9 psi, `<ratedpower1>` 1200 hp, `<ratedrpm1>` 2500, `<ratedaltitude1>` 0 ft).
  The file had none, so its engines could not get more than the outside air pressure (about 30 inHg)
  and gave about 500 of their 1,200 hp at sea level: the B-17 could not take off. Now take-off
  manifold pressure is 46 inHg, the published take-off rating. The real turbo-supercharger holds that
  up to about 25,000 ft; this one is rated at sea level and gives less higher up (JSBSim ties the
  boost to engine rpm, and a boost sized for 25,000 ft made the engines race at idle).
- Not changed, and still unrealistic: the propeller (`engine/propHS139v.xml`, an early Aero-Matic
  file) gives only about half the thrust of the real one at take-off speeds, so the B-17 needs about
  80 s and a very long runway to lift off and climbs slowly; the rudder command is clipped to 35 %
  in the flight-control system; the engines idle at about 1,400 rpm.

## Fokker 100 (`aircraft/fokker100/fokker100.xml`, `aircraft/fokker100/Systems/pushback.xml`)

- Empty-weight centre of gravity `x` changed from `719.81` to `693.81` in — the value the file itself
  keeps in a comment next to it. At 719.81 the loaded aircraft balances behind its aerodynamic centre
  (static margin about −1 % of the chord, measured): it is unstable in pitch and JSBSim's trim could
  not balance it on an approach. At 693.81 the margin is about +12 %.
- `LEFT_WING` / `RIGHT_WING` contact points: `y` changed from ∓1105.4 to ∓552.7 in. 1105.4 in is the
  whole wingspan (92.1 ft); the wing tips are half of it out. At the old positions the "wing tips"
  touched the ground at a bank of only 3 degrees.
- `Systems/pushback.xml`: the five FlightGear properties it reads (`/sim/model/pushback/position-norm`,
  `/sim/model/pushback/kp`, `ki`, `kd` and `/gear/gear/wow`) are declared in the file. FlightGear
  creates them itself; without FlightGear JSBSim stopped with "No node found". All stay 0 (no
  pushback tug attached), so the system does nothing.

## Everything else

Unchanged: `c310`, `J3Cub`, `DHC6`, `p51d`, `A320`, `f16`, `t6texan2`, `f15` and all other engine,
propeller and system files (including `CFM56`, `GE-CF6-80C2-B1F`, `propHS139v`, `Tay-620`, used by
the new aircraft). (FlightGear-only inputs that some of them read — e.g. the P-51D's manifold-pressure
regulator — are supplied by the simulator at run time instead; see `fgMirror` in
`src/aircraft/catalog.ts`.)
