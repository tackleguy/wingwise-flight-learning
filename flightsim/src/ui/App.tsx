/**
 * SkyReady Flight Simulator — the app shell: start screen (aircraft, airport search, where to start,
 * weather, time of day), the 3D world with the cockpit panel, and a small in-flight toolbar.
 */
import { useEffect, useRef, useState } from "react";
import { AIRCRAFT_LIST, getAircraft, type AircraftId } from "@/aircraft/catalog";
import { Runtime } from "@/app/runtime";
import { gradeTouchdown, type LandingRating } from "@/core/landing";
import type { SpawnKind, SpawnRequest } from "@/core/types";
import { validateSpawnRequest } from "@/core/spawn-options";
import { planSpawn } from "@/core/spawn";
import { geoFsFlightLink } from "@/core/geofs-link";
import type { AirportSummary } from "@/data/world-data";
import { basicKeyboard } from "@/dev/basic";
import { createInstruments } from "@/instruments";
import { CockpitPanel, ExplainCard, type InstrumentId } from "@/panel";
import { createScenery } from "@/scenery";
import { createCrash } from "@/crash";
import { createSky, type Sky } from "@/sky";
import { createFailureEffects } from "@/systems/failures";
import { PREFIX as STORAGE_PREFIX } from "@/core/storage";
import { RESULTS_KEY, createTraining, getTest, makeInspection, prepareTestFlight, type InspectionItem, type StoredResult, type TestDef, type TestResult, type TrainingModule } from "@/training";
import { Debrief } from "@/training/ui/Debrief";
import { TestHud } from "@/training/ui/TestHud";
import { TestsMenu } from "@/training/ui/TestsMenu";
import { Walkaround } from "@/training/ui/Walkaround";
import { createViews, type ViewsModule } from "@/views";
import { createWeather, type WeatherApi } from "@/weather";
import { ATTRIBUTION } from "@/world/world";
import { LandingCard } from "./LandingCard";
import { CockpitFrame } from "./CockpitFrame";
import { AirportMap, windComponents } from "./AirportMap";
import { FlightReplay } from "@/core/replay";
import { ReplayControls } from "./ReplayControls";
import { FlightDeck, SimControl } from "./FlightDeck";
import { LIVERIES, type LiveryId } from "@/aircraft/liveries";
import { WorldPlacement } from "./WorldPlacement";

interface Mods {
  rt: Runtime;
  weather: WeatherApi;
  sky: Sky;
  views: ViewsModule;
  training: TrainingModule;
  replay: FlightReplay;
}

const STARTS: { kind: SpawnKind; label: string }[] = [
  { kind: "runway", label: "On the runway" },
  { kind: "gate", label: "At Gate G1" },
  { kind: "final", label: "Short final" },
  { kind: "air", label: "In the air" },
  { kind: "ramp", label: "Parked, engine off" },
];
const TIMES: { label: string; hours: number | null }[] = [
  { label: "Right now", hours: null },
  { label: "Morning", hours: 8 },
  { label: "Midday", hours: 12 },
  { label: "Sunset", hours: 18.5 },
  { label: "Night", hours: 23 },
];
const DISCLAIMER = "A learning aid — NOT an FAA-approved training device. Time in this simulator cannot be logged.";
const KEYS: [string, string][] = [
  ["Arrow keys", "Yoke: pitch (up/down) and roll (left/right)"],
  ["A / D", "Rudder left / right (also steers on the ground)"],
  ["W / S", "Throttle up / down"],
  ["F / Shift+F", "Flaps: down one notch / up one notch"],
  ["G", "Landing gear up / down (aircraft with retractable gear)"],
  ["B", "Parking brake on / off"],
  ["Space", "Wheel brakes (hold)"],
  ["V", "Next view (cockpit, chase, tower, free)"],
  ["Mouse drag / wheel", "Look around / zoom"],
  ["P", "Pause"],
  ["R", "Reset to short final"],
  ["N", "Toggle live airport map"],
  ["M", "Menu (pick another airport)"],
];
const btn = "rounded-md bg-slate-800/85 px-3 py-1.5 text-sm font-medium text-slate-100 hover:bg-slate-700 active:bg-slate-600";

export function App() {
  const worldEl = useRef<HTMLDivElement>(null);
  const mods = useRef<Mods | null>(null);
  const [status, setStatus] = useState("Loading…");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [menu, setMenu] = useState(true);
  const [flying, setFlying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState(() => new URLSearchParams(location.search).get("apt") ?? "");
  const [results, setResults] = useState<AirportSummary[]>([]);
  const [airport, setAirport] = useState<AirportSummary | null>(null);
  const [runwayEndId, setRunwayEndId] = useState<string | null>(null);
  const [kind, setKind] = useState<SpawnKind>("runway");
  const [locationMode, setLocationMode] = useState<"airport" | "world">("airport");
  const [latitude, setLatitude] = useState("37.4611");
  const [longitude, setLongitude] = useState("-122.115");
  const [startAltitude, setStartAltitude] = useState("");
  const [altitudeReference, setAltitudeReference] = useState<"agl" | "msl">("agl");
  const [startSpeed, setStartSpeed] = useState("");
  const [startHeading, setStartHeading] = useState("");
  const [spawnError, setSpawnError] = useState("");
  const [aiImagery, setAiImagery] = useState(true);
  const [wx, setWx] = useState("real");
  const [time, setTime] = useState(0);
  const [toast, setToast] = useState("");
  const [landing, setLanding] = useState<LandingRating | null>(null);
  const [help, setHelp] = useState(false);
  const [credits, setCredits] = useState(false);
  const [explain, setExplain] = useState(false);
  const [card, setCard] = useState<InstrumentId | null>(null);
  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState("");
  const [showMap, setShowMap] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const viewBeforeReplay = useRef<ViewsModule["mode"] | null>(null);
  const [digitalPanel, setDigitalPanel] = useState(true);
  const [livery, setLivery] = useState<LiveryId>("original");
  const [livePos, setLivePos] = useState<{ lat: number; lon: number; headingTrue: number; gsKt: number; aglFt: number; windDir: number; windKt: number; airportIdent: string | null } | null>(null);
  /** Aircraft chosen in the menu, and the one actually flying (the panel is rebuilt when it changes). */
  const [aircraftId, setAircraftId] = useState<AircraftId>("c172p");
  const [flownId, setFlownId] = useState<AircraftId>("c172p");
  // Tests mode
  const [tab, setTab] = useState<"fly" | "tests">(() => (new URLSearchParams(location.search).get("tab") === "tests" ? "tests" : "fly"));
  const [result, setResult] = useState<TestResult | null>(null);
  const [walk, setWalk] = useState<InspectionItem[] | null>(null);
  const [scores, setScores] = useState<Record<string, StoredResult>>({});

  // ---- create the simulator once
  useEffect(() => {
    let dead = false;
    let created: Runtime | null = null;
    const offs: (() => void)[] = [];
    (async () => {
      try {
        const container = worldEl.current;
        if (!container) return;
        const rt = await Runtime.create({ container, onProgress: (m) => !dead && setStatus(m) });
        created = rt;
        if (dead) return rt.destroy();
        const { sim, world } = rt;
        const weather = sim.use(createWeather());
        sim.use(createInstruments());
        const sky = sim.use(createSky(world));
        sim.use(createScenery(world));
        // Crash physics (src/crash): after a crash the aircraft tumbles, slides and breaks up; before the views, which draw it.
        sim.use(createCrash(world));
        const replay = sim.use(new FlightReplay(sim));
        const views = sim.use(createViews(world));
        sim.use(basicKeyboard());
        // Electrical system (battery, alternator, buses) and what injected failures do (see src/systems/failures.ts).
        sim.use(createFailureEffects());
        // Tests mode: scored exercises (src/training)
        const training = sim.use(createTraining());
        setScores(training.results());
        // The website merges the scores saved in the pilot's account into this device's list
        // (from another page or tab of the same site): show them as soon as they arrive.
        const onStorage = (e: StorageEvent) => {
          if (e.key === null || e.key === STORAGE_PREFIX + RESULTS_KEY) setScores(training.results());
        };
        window.addEventListener("storage", onStorage);
        offs.push(() => window.removeEventListener("storage", onStorage));
        offs.push(
          training.onResult((r) => {
            setScores(training.results());
            const show = () => {
              setResult(r);
              if (r.id !== "walkaround") sim.setPaused(true);
            };
            if (!sim.state.crash) return show();
            // after a crash, let the wreck come to rest first (at most 12 s)
            let done = false;
            const once = () => {
              if (done) return;
              done = true;
              offSettled();
              offSpawn();
              clearTimeout(timer);
              show();
            };
            const offSettled = sim.events.on("crashSettled", once);
            const offSpawn = sim.events.on("spawn", once); // restarted before it came to rest
            const timer = setTimeout(once, 12000);
          }),
        );
        offs.push(views.attach(container));
        offs.push(sim.events.on("message", (m) => setToast(m.text)));
        offs.push(sim.events.on("pause", (p) => setPaused(p.paused)));
        offs.push(
          sim.events.on("touchdown", (td) => {
            if (sim.state.crash) return;
            const nearby = rt.data.runwaysNear(td.lat, td.lon, 3);
            const r = gradeTouchdown(td, nearby, rt.data.nearestAirport(td.lat, td.lon)?.ident ?? null);
            setLanding(r);
          }),
        );
        offs.push(sim.events.on("spawn", () => { setLanding(null); setReplaying(false); }));
        offs.push(sim.events.on("crash", (c) => setToast(`Crash: ${c.reason}`)));
        offs.push(
          sim.events.on("crashSettled", (e) => {
            const pieces = 1 + e.piecesOff + e.fragments;
            setToast(`The aircraft has come to rest${pieces > 1 ? ` in ${pieces} pieces` : ""}. Press R to restart on short final, or M for the menu.`);
          }),
        );
        offs.push(sim.events.on("stall", () => setToast("STALL — lower the nose, add full power, level the wings.")));
        mods.current = { rt, weather, sky, views, training, replay };
        (window as unknown as { skyready: unknown }).skyready = { rt, sim, world, weather, sky, views, replay };
        const apt = sim.data.getAirport(new URLSearchParams(location.search).get("apt") ?? "KPAO");
        if (apt) setAirport(apt);
        // ?aircraft=<id> picks an aircraft from a link; otherwise the one flown last time
        const fromUrl = new URLSearchParams(location.search).get("aircraft");
        setAircraftId(getAircraft(fromUrl ?? sim.aircraft.id).id);
        setReady(true);
        setStatus("");
      } catch (e) {
        console.error(e);
        if (!dead) setError("The simulator could not start in this browser. It needs WebGL (3D graphics) switched on. " + String(e));
      }
    })();
    return () => {
      dead = true;
      offs.forEach((f) => f());
      created?.destroy();
      mods.current = null;
    };
  }, []);

  // ---- the walk-around covers the whole screen: pause the flight and stop drawing the 3D world meanwhile
  const walking = walk !== null;
  useEffect(() => {
    const m = mods.current;
    if (!walking || !m) return;
    m.rt.sim.setPaused(true);
    m.rt.stop();
    return () => {
      if (flying) m.rt.start();
    };
  }, [walking, flying]);

  // ---- airport search
  useEffect(() => {
    const m = mods.current;
    if (!ready || !m) return;
    setResults(query.trim().length >= 2 ? m.rt.sim.data.searchAirports(query, 8) : []);
  }, [query, ready]);

  // ---- read-outs a few times a second
  useEffect(() => {
    if (!flying) return;
    const id = setInterval(() => {
      const m = mods.current;
      if (!m) return;
      const s = m.rt.sim.state;
      const ac = m.rt.sim.aircraft;
      const gear = ac.retractableGear ? ` · gear ${s.gearPosNorm > 0.98 ? "down" : s.gearPosNorm < 0.02 ? "up" : "moving"}` : "";
      setHud(`${ac.shortName} · ${Math.round(s.kcas)} kt · ${Math.round(s.altMslFt)} ft${gear} · view: ${m.views.mode}`);
      setLivePos({
        lat: s.lat,
        lon: s.lon,
        headingTrue: s.headingTrue,
        gsKt: s.gsKt,
        aglFt: s.aglFt,
        windDir: s.windDirTrue,
        windKt: s.windKt,
        airportIdent: m.rt.sim.data.nearestAirport(s.lat, s.lon)?.ident ?? airport?.ident ?? null,
      });
    }, 300);
    return () => clearInterval(id);
  }, [flying, airport]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 7000);
    return () => clearTimeout(id);
  }, [toast]);

  const reset = () => {
    const m = mods.current;
    if (m?.replay.active) return;
    if (m && flying) void m.rt.sim.resetToShortFinal().catch((e) => setToast(String(e)));
  };

  const openReplay = (moment?: number) => {
    const m = mods.current;
    if (!m) return;
    if (!m.replay.active) viewBeforeReplay.current = m.views.mode;
    if (!m.replay.open(moment)) { setToast("Record a few seconds of flight first."); return; }
    m.views.setMode("chase");
    setLanding(null);
    setReplaying(true);
  };
  const closeReplay = () => { const m = mods.current; m?.replay.close(); if (m && viewBeforeReplay.current) m.views.setMode(viewBeforeReplay.current); viewBeforeReplay.current = null; setReplaying(false); };

  // ---- extra keys
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const m = mods.current;
      if ((e.target as HTMLElement)?.closest?.("input, select, textarea")) return;
      if (m?.replay.active && !["KeyV", "KeyN"].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); if (e.code === "Escape") closeReplay(); return; }
      if (!m || !flying || menu || e.repeat || (e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.code === "KeyV") m.views.next();
      else if (e.code === "KeyR") reset();
      else if (e.code === "KeyM") setMenu(true);
      else if (e.code === "KeyN") setShowMap((x) => !x);
      else if (e.code === "KeyH") setHelp((h) => !h);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  const spawnRequest = (): SpawnRequest => {
    const airborne = kind === "air" || kind === "final";
    return {
      kind,
      ...(locationMode === "world" ? { lat: Number.parseFloat(latitude), lon: Number.parseFloat(longitude) } : airport ? { airportIdent: airport.ident, ...(runwayEndId ? { runwayEndId } : {}) } : {}),
      ...(airborne && startAltitude.trim() ? altitudeReference === "msl" ? { altFtMsl: Number.parseFloat(startAltitude) } : { heightAboveGroundFt: Number.parseFloat(startAltitude) } : {}),
      ...(airborne && startSpeed.trim() ? { kias: Number.parseFloat(startSpeed) } : {}),
      ...(startHeading.trim() && (kind === "air" || kind === "ground") ? { headingTrue: Number.parseFloat(startHeading) } : {}),
    };
  };

  const openGeoFs = async () => {
    const md = mods.current;
    if (!md || busy || (locationMode === "airport" && !airport)) return;
    let target: Window | null = null;
    setSpawnError("");
    try {
      const req = spawnRequest();
      validateSpawnRequest(req);
      const p = planSpawn(req, md.rt.sim.data, md.rt.sim.env, getAircraft(aircraftId));
      target = window.open("about:blank", "_blank");
      if (!target) throw new Error("Allow a new tab to open GeoFS.");
      target.opener = null;
      setBusy(true);
      setStatus("Preparing GeoFS location…");
      const elevation = md.rt.world.elevation;
      await elevation.ensure(p.lat, p.lon, 0.5).catch(() => undefined);
      await elevation.ensure(p.refLat, p.refLon, 0.5).catch(() => undefined);
      const ground = elevation.groundFt(p.lat, p.lon) ?? p.fallbackElevFt;
      const refGround = elevation.groundFt(p.refLat, p.refLon) ?? p.fallbackElevFt;
      const altFtMsl = p.onGround ? ground : Math.max(p.altFtMsl ?? refGround + (p.heightAboveRefFt ?? 3000), ground + 300);
      target.location.href = geoFsFlightLink({ lat: p.lat, lon: p.lon, altFtMsl, headingTrue: p.headingTrue, kias: p.kias, onGround: p.onGround });
    } catch (e) { target?.close(); setSpawnError(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); setStatus(""); }
  };

  const fly = async () => {
    const m = mods.current;
    if (!m || (locationMode === "airport" && !airport) || busy) return;
    setSpawnError("");
    const req = spawnRequest();
    try { validateSpawnRequest(req); } catch (e) { setSpawnError(e instanceof Error ? e.message : String(e)); return; }
    setBusy(true);
    try {
      const { sim } = m.rt;
      m.training.clear();
      setResult(null);
      sim.setAircraft(aircraftId);
      m.rt.world.setAiImagery(aiImagery, () => setToast("AI imagery is unavailable here; using satellite imagery instead."));
      if (wx === "real") {
        setStatus("Getting the real weather…");
        const r = await m.weather.loadRealWeather(req.lat ?? airport?.lat ?? 0, req.lon ?? airport?.lon ?? 0, locationMode === "airport" ? airport?.ident : undefined);
        setToast(r.message);
      } else m.weather.applyPreset(wx);
      setStatus("Loading the terrain…");
      await sim.spawn(req);
      const hours = TIMES[time]?.hours;
      if (hours != null) m.sky.setLocalSolarTime(hours);
      m.views.setMode("cockpit");
      sim.setPaused(false);
      m.rt.start();
      setFlownId(sim.aircraft.id);
      setFlying(true);
      setMenu(false);
    } catch (e) {
      console.error(e);
      setSpawnError("Could not start there: " + String(e));
      setToast("Could not start there: " + String(e));
    } finally {
      setStatus("");
      setBusy(false);
    }
  };

  /** Start a test: the walk-around opens its inspection; flying tests place the aircraft and begin. */
  const startTest = async (def: TestDef) => {
    const md = mods.current;
    if (!md || busy) return;
    setResult(null);
    md.training.clear();
    if (def.walkaround) {
      setWalk(makeInspection());
      setMenu(false);
      return;
    }
    setBusy(true);
    try {
      setStatus("Preparing the test…");
      await prepareTestFlight(md.rt.sim, md.weather, md.sky, def);
      md.training.begin(def, md.rt.sim);
      md.views.setMode("cockpit");
      md.rt.sim.setPaused(false);
      md.rt.start();
      setAircraftId("c172p");
      setFlownId("c172p");
      setFlying(true);
      setMenu(false);
      setToast(`Test started: ${def.title}. The test panel is at the top.`);
    } catch (e) {
      console.error(e);
      setToast("Could not start the test: " + String(e));
    } finally {
      setStatus("");
      setBusy(false);
    }
  };

  const m = mods.current;
  return (
    <div className="fixed inset-0 overflow-hidden bg-slate-950 text-slate-100 select-none">
      <div ref={worldEl} className="absolute inset-0" />

      {flying && m && (
        <>
          {!replaying && <CockpitFrame key={`frame-${flownId}`} sim={m.rt.sim} views={m.views} />}
          {!replaying && (digitalPanel ? <FlightDeck sim={m.rt.sim} readOnly={false} /> : <CockpitPanel key={flownId} sim={m.rt.sim} explainMode={explain} onExplain={setCard} onCoverage={(f) => m.views.setCockpitHorizonFraction(f > 0 ? Math.max(0.2, (1 - f) * 0.62) : 0.5)} />)}
          <div className="absolute left-2 top-2 z-20 flex flex-wrap items-center gap-1.5">
            <button className={btn} disabled={replaying} onClick={() => setMenu(true)}>Menu</button>
            <button className={btn} onClick={() => m.views.next()}>View</button>
            <button className={btn} disabled={replaying} onClick={() => m.rt.sim.setPaused(!m.rt.sim.paused)}>{paused ? "Resume" : "Pause"}</button>
            <button className={btn} disabled={replaying} onClick={reset}>Short final</button>
            <SimControl disabled={replaying} onClick={() => openReplay()}>Replay</SimControl>
            <SimControl disabled={replaying} onClick={() => { m.replay.mark(); setToast("Flight moment marked for replay."); }}>Mark moment</SimControl>
            <SimControl onClick={() => setDigitalPanel(x => !x)}>{digitalPanel ? "Classic panel" : "Digital panel"}</SimControl>
            <button className={`${btn} ${showMap ? "!bg-sky-600" : ""}`} onClick={() => setShowMap((x) => !x)}>Map</button>
            <button className={`${btn} ${explain ? "!bg-sky-600" : ""}`} onClick={() => setExplain((x) => !x)}>Explain</button>
            <button className={btn} onClick={() => setHelp(true)}>Keys</button>
            <span className="rounded-md bg-slate-900/70 px-2 py-1 text-xs tabular-nums text-slate-200">{hud}</span>
          </div>
          <TestHud training={m.training} />
          {showMap && !menu && livePos && (() => {
            const near = livePos.airportIdent ? m.rt.sim.data.getAirport(livePos.airportIdent) : undefined;
            if (!near) return null;
            return (
              <div className="absolute right-2 top-12 z-20 w-64 shadow-2xl">
                <AirportMap
                  airport={near}
                  selectedRunwayEndId={runwayEndId}
                  windDirTrue={livePos.windDir}
                  windKt={livePos.windKt}
                  aircraft={{ lat: livePos.lat, lon: livePos.lon, headingTrue: livePos.headingTrue }}
                  compact
                />
                <div className="mt-1 flex items-center justify-between rounded-lg border border-slate-700 bg-slate-950/90 px-2.5 py-1 font-mono text-[11px] text-slate-200">
                  <span>HDG {String(Math.round(livePos.headingTrue)).padStart(3, "0")}°</span>
                  <span>GS {Math.round(livePos.gsKt)} kt</span>
                  <span>AGL {Math.round(livePos.aglFt)} ft</span>
                </div>
              </div>
            );
          })()}
          {explain && !card && <div className="absolute left-1/2 top-14 z-20 -translate-x-1/2 rounded-md bg-sky-700/90 px-3 py-1.5 text-sm">Tap any instrument to have it explained.</div>}
          {paused && !replaying && <div className="absolute left-1/2 top-1/3 z-20 -translate-x-1/2 rounded-lg bg-slate-900/85 px-5 py-3 text-lg font-semibold">Paused — press P to continue</div>}
          {card && <ExplainCard id={card} sim={m.rt.sim} onClose={() => setCard(null)} />}
          {landing && !menu && <LandingCard rating={landing} onClose={() => setLanding(null)} onReplay={() => openReplay(m.replay.status.moments.filter(x => x.label === "Landing").at(-1)?.at)} />}
          {replaying && <ReplayControls replay={m.replay} onClose={closeReplay} />}
        </>
      )}

      {toast && !menu && <div className="absolute right-2 top-2 z-30 max-w-sm rounded-md bg-slate-900/90 px-3 py-2 text-sm shadow-lg">{toast}</div>}

      {menu && (
        <div className="absolute inset-0 z-40 grid place-items-center overflow-y-auto bg-slate-950/80 p-4 select-text">
          <div className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
            <h1 className="flex items-center gap-2.5 text-2xl font-semibold">
              <img src="./favicon.svg" alt="" width={32} height={32} className="shrink-0" />
              SkyReady Flight Simulator
            </h1>
            <p className="mt-3 rounded-md border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">{DISCLAIMER}</p>

            {error ? (
              <p className="mt-4 text-sm text-red-300">{error}</p>
            ) : !ready ? (
              <p className="mt-4 text-sm text-slate-300">{status}</p>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-slate-800 p-1" role="tablist">
                  {(["fly", "tests"] as const).map((k) => (
                    <button key={k} role="tab" aria-selected={tab === k} data-tab={k} className={`min-h-10 rounded-md text-sm font-semibold ${tab === k ? "bg-sky-600" : "hover:bg-slate-700"}`} onClick={() => setTab(k)}>
                      {k === "fly" ? "Free flight" : "Tests"}
                    </button>
                  ))}
                </div>
                {tab === "tests" ? (
                  <>
                    <TestsMenu results={scores} busy={busy} onStart={(d) => void startTest(d)} />
                    {busy && <p className="mt-2 text-sm text-slate-300">{status}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {flying && <button className={btn} onClick={() => setMenu(false)}>Back to flight</button>}
                      <button className={btn} onClick={() => setHelp(true)}>Controls</button>
                    </div>
                  </>
                ) : (
                <>
                <label className="mt-4 block text-sm font-medium">Aircraft</label>
                <div className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-5" role="radiogroup" aria-label="Aircraft">
                  {AIRCRAFT_LIST.map((a) => (
                    <button
                      key={a.id}
                      role="radio"
                      aria-checked={aircraftId === a.id}
                      data-aircraft={a.id}
                      className={`min-h-11 rounded-md px-2 py-1.5 text-left text-xs leading-tight ${aircraftId === a.id ? "bg-sky-600" : "bg-slate-800 hover:bg-slate-700"}`}
                      onClick={() => setAircraftId(a.id)}
                    >
                      <span className="block text-sm font-semibold">{a.shortName}</span>
                      <span className="block text-slate-300">{a.category}</span>
                    </button>
                  ))}
                </div>
                {(() => {
                  const a = getAircraft(aircraftId);
                  return (
                    <div className="mt-1.5 rounded-md bg-slate-800/60 px-3 py-2 text-sm">
                      <p><b>{a.name}.</b> {a.blurb}</p>
                      <p className="mt-1 text-slate-300"><b>Take-off:</b> {a.tips}</p>
                      <p className="mt-1 text-xs text-slate-400">{a.realism}</p>
                    </div>
                  );
                })()}

                <label className="mt-3 block text-sm font-medium">Livery
                  <select aria-label="Livery" className="mt-1 w-full rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-sm" value={livery} onChange={e => { const chosen = LIVERIES.find(x => x.id === e.target.value); if (chosen) { setLivery(chosen.id); m.rt.sim.liveryId = chosen.id; } }}>
                    {LIVERIES.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </label>
                <div className="mt-4 flex gap-2" role="group" aria-label="Departure location">
                  <SimControl aria-pressed={locationMode === "airport"} onClick={() => { setLocationMode("airport"); if (kind === "ground") setKind("runway"); setSpawnError(""); }}>Airport</SimControl>
                  <SimControl aria-pressed={locationMode === "world"} onClick={() => { setLocationMode("world"); setKind("air"); setSpawnError(""); }}>Anywhere on Earth</SimControl>
                </div>
                {locationMode === "world" ? <>
                  <WorldPlacement position={{ lat: Number.parseFloat(latitude), lon: Number.parseFloat(longitude) }} onChange={p => { setLatitude(String(p.lat)); setLongitude(String(p.lon)); setSpawnError(""); }} />
                  <div className="spawn-fields">
                    <label>Latitude (°)<input aria-label="Latitude" type="number" min={-90} max={90} step="any" value={latitude} onChange={e => setLatitude(e.target.value)} /></label>
                    <label>Longitude (°)<input aria-label="Longitude" type="number" min={-180} max={180} step="any" value={longitude} onChange={e => setLongitude(e.target.value)} /></label>
                  </div>
                </> : <>
                <label className="mt-4 block text-sm font-medium">Airport</label>
                <input
                  className="mt-1 w-full rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-sm outline-none focus:border-sky-400"
                  placeholder="Search by name, city or code (e.g. Heathrow, KSFO)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {results.length > 0 && (
                  <ul className="mt-1 max-h-44 overflow-y-auto rounded-md border border-slate-700 bg-slate-800 text-sm">
                    {results.map((a) => (
                      <li key={a.ident}>
                        <button className="block w-full px-3 py-1.5 text-left hover:bg-slate-700" onClick={() => { setAirport(a); setRunwayEndId(null); setQuery(""); }}>
                          <b>{a.ident}</b> — {a.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-1 text-sm text-sky-300">{airport ? `Selected: ${airport.ident} — ${airport.name}` : "No airport selected yet."}</p>

                {airport && m && (() => {
                  const fullApt = m.rt.sim.data.getAirport(airport.ident);
                  if (!fullApt || fullApt.runways.length === 0) return null;
                  const w = m.rt.sim.env.wind[0] ?? { dirTrue: 0, kt: 0 };
                  const ends = fullApt.runways.flatMap((rw) =>
                    rw.ends.map((end) => ({ end, lengthFt: rw.lengthFt, surface: rw.surface })),
                  );
                  const activeEnd = runwayEndId ?? ends[0]?.end.id ?? null;
                  return (
                    <div className="mt-2.5 grid gap-2.5 sm:grid-cols-[1.15fr_1fr]">
                      <AirportMap
                        airport={fullApt}
                        selectedRunwayEndId={activeEnd}
                        gateSelected={kind === "gate"}
                        windDirTrue={w.dirTrue}
                        windKt={w.kt}
                        onSelectRunway={(id) => {
                          setRunwayEndId(id);
                          if (kind === "gate") setKind("runway");
                        }}
                        onSelectGate={() => setKind("gate")}
                      />
                      <div className="flex max-h-56 flex-col gap-1 overflow-y-auto pr-0.5">
                        <span className="text-xs font-medium text-slate-300">Runway choice</span>
                        {ends.map(({ end, lengthFt }) => {
                          const { headwind, crosswind } = windComponents(w.dirTrue, w.kt, end.headingTrue);
                          const active = activeEnd === end.id && kind !== "gate";
                          return (
                            <button
                              key={end.id}
                              type="button"
                              onClick={() => {
                                setRunwayEndId(end.id);
                                if (kind === "gate") setKind("runway");
                              }}
                              className={`flex items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs ${active ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-200 hover:bg-slate-700"}`}
                            >
                              <span className="font-mono font-semibold">RWY {end.id}</span>
                              <span className="text-[11px] opacity-85">
                                {Math.round(lengthFt).toLocaleString()} ft
                                {w.kt > 0 ? ` · ${headwind >= 0 ? `HW ${headwind}` : `TW ${-headwind}`} / XW ${Math.abs(crosswind)}` : ""}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
                </>}

                <label className="mt-3 block text-sm font-medium">Start</label>
                <div className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                  {(locationMode === "world" ? [{ kind: "air" as const, label: "In the air" }, { kind: "ground" as const, label: "On the ground" }] : STARTS).map((s) => (
                    <button key={s.kind} className={`rounded-md px-2 py-2 text-sm ${kind === s.kind ? "bg-sky-600" : "bg-slate-800 hover:bg-slate-700"}`} onClick={() => setKind(s.kind)}>{s.label}</button>
                  ))}
                </div>

                {(kind === "air" || kind === "final") && <div className="spawn-fields">
                  <label>Starting altitude (ft)<input aria-label="Starting altitude" type="number" min={altitudeReference === "agl" ? 300 : -1500} max={100000} step="any" placeholder={kind === "final" ? "Automatic approach altitude" : "3,000 above ground"} value={startAltitude} onChange={e => setStartAltitude(e.target.value)} /></label>
                  <label>Altitude reference<select aria-label="Altitude reference" value={altitudeReference} onChange={e => setAltitudeReference(e.target.value === "msl" ? "msl" : "agl")}><option value="agl">Above ground (AGL)</option><option value="msl">Above sea level (MSL)</option></select></label>
                  <label>Starting airspeed (kt)<input aria-label="Starting airspeed" type="number" min={1} max={2000} step="any" placeholder={String(kind === "final" ? getAircraft(aircraftId).v.approach : getAircraft(aircraftId).cruiseKt)} value={startSpeed} onChange={e => setStartSpeed(e.target.value)} /></label>
                  {kind === "air" && <label>Heading (° true)<input aria-label="Starting heading" type="number" min={0} max={360} step="any" placeholder="Automatic" value={startHeading} onChange={e => setStartHeading(e.target.value)} /></label>}
                </div>}
                {kind === "ground" && <label className="spawn-fields">Heading (° true)<input aria-label="Starting heading" type="number" min={0} max={360} placeholder="0" value={startHeading} onChange={e => setStartHeading(e.target.value)} /></label>}
                {kind === "ground" && <p className="spawn-warning">Parked on local terrain at 0 kt. Choose clear, level land; buildings remain solid.</p>}
                {(kind === "air" || kind === "final") && <p className="spawn-warning">Minimum terrain clearance: 300 ft. {startSpeed && Number(startSpeed) < getAircraft(aircraftId).v.s1 ? "Selected speed is below this aircraft’s clean stall speed." : startSpeed && Number(startSpeed) > getAircraft(aircraftId).v.ne ? "Selected speed exceeds this aircraft’s VNE." : ""}</p>}
                <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={aiImagery} onChange={e => setAiImagery(e.target.checked)} />AI-enhanced satellite imagery · Satlas / Ai2</label>
                {aiImagery && <p className="spawn-warning">AI-enhanced ground detail can be inaccurate; terrain and collisions use physical data.</p>}

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium">Weather</label>
                    <select className="mt-1 w-full rounded-md border border-slate-600 bg-slate-800 px-2 py-2 text-sm" value={wx} onChange={(e) => setWx(e.target.value)}>
                      <option value="real">Real weather now</option>
                      {m?.weather.presets().map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium">Time of day</label>
                    <select className="mt-1 w-full rounded-md border border-slate-600 bg-slate-800 px-2 py-2 text-sm" value={time} onChange={(e) => setTime(Number(e.target.value))}>
                      {TIMES.map((t, i) => <option key={t.label} value={i}>{t.label}</option>)}
                    </select>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <SimControl className="px-5" disabled={(locationMode === "airport" && !airport) || busy} onClick={() => void fly()}>{busy ? status || "Starting…" : "Fly"}</SimControl>
                  <SimControl disabled={busy} onClick={() => void openGeoFs()}>Open location in GeoFS ↗</SimControl>
                  {flying && <button className={btn} onClick={() => setMenu(false)}>Back to flight</button>}
                  <button className={btn} onClick={() => setHelp(true)}>Controls</button>
                  <button className={btn} onClick={() => setCredits(true)}>Credits</button>
                </div>
                <p className="spawn-warning">GeoFS opens this location in its Cessna 172 with altitude and speed autopilot targets. Its controls are separate; SkyReady aircraft and replay stay here.</p>
                {spawnError && <p className="spawn-warning" role="alert">{spawnError}</p>}
                </>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {walk && m && (
        <Walkaround
          items={walk}
          onDone={(r) => {
            setWalk(null);
            m.training.record(r);
          }}
          onCancel={() => {
            setWalk(null);
            setTab("tests");
            setMenu(true);
          }}
        />
      )}

      {result && m && (
        <Debrief
          result={result}
          def={getTest(result.id)}
          onRetry={() => {
            const d = getTest(result.id);
            setResult(null);
            if (d) void startTest(d);
          }}
          onTests={() => {
            setResult(null);
            m.training.clear();
            setTab("tests");
            setMenu(true);
          }}
          onClose={
            flying && result.id !== "walkaround"
              ? () => {
                  setResult(null);
                  m.training.clear();
                  m.rt.sim.setPaused(false);
                }
              : null
          }
        />
      )}

      {(help || credits) && (
        <div className="absolute inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/80 p-4 select-text" onClick={() => { setHelp(false); setCredits(false); }}>
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-5 text-sm" onClick={(e) => e.stopPropagation()}>
            {help ? (
              <>
                <h2 className="text-lg font-semibold">Controls</h2>
                <table className="mt-2 w-full"><tbody>
                  {KEYS.map(([k, d]) => <tr key={k} className="border-t border-slate-800"><td className="py-1 pr-3 font-mono text-sky-300">{k}</td><td className="py-1">{d}</td></tr>)}
                </tbody></table>
                <p className="mt-2 text-slate-300">Take-off in the {getAircraft(m?.rt.sim.aircraft.id).name}: {getAircraft(m?.rt.sim.aircraft.id).tips}</p>
                <p className="mt-1 text-slate-400">The parking brake is B. Aircraft with a constant-speed propeller keep the propeller lever fully forward; the throttle moves all engines together.</p>
              </>
            ) : (
              <>
                <h2 className="text-lg font-semibold">SkyReady Flight Simulator — credits</h2>
                <p className="mt-2 text-amber-200">{DISCLAIMER}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-300">
                  <li>Flight physics: JSBSim (LGPL-2.1) as built into FlightGear 2024.2 (gitlab.com/flightgear/flightgear), compiled to WebAssembly; flight models from JSBSim's aircraft collection (the Cessna 172P tuned by SkyReady; Cessna 310 and F-16 files are GPL)</li>
                  <li>Aircraft 3D models: FlightGear hangars (FGData and FGAddon), GPL — authors and licences in public/models/fg/CREDITS.md</li>
                  <li>3D globe: CesiumJS (Apache-2.0)</li>
                  <li>{ATTRIBUTION.terrain}</li>
                  <li>{ATTRIBUTION.satlas}</li>
                  <li dangerouslySetInnerHTML={{ __html: `Imagery: ${ATTRIBUTION.sentinel}; ${ATTRIBUTION.blueMarble}; ${ATTRIBUTION.usgs}; ${ATTRIBUTION.nightLights}` }} />
                  <li>Airports, runways and navaids: OurAirports (public domain)</li>
                  <li>Weather: aviationweather.gov (NOAA), api.weather.gov, Open-Meteo (CC BY 4.0)</li>
                  <li>Magnetic variation: NOAA World Magnetic Model</li>
                </ul>
                <p className="mt-2 text-slate-400">Full list with licences: CREDITS.md in the project.</p>
              </>
            )}
            <button className={`${btn} mt-3`} onClick={() => { setHelp(false); setCredits(false); }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
