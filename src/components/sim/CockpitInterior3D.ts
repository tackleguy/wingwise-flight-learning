import * as THREE from "three";
import type { AircraftPerf } from "@/lib/data/types";
import type { SimSnapshot } from "@/sim/types";

export type CockpitStyle = "ga" | "airliner" | "fighter";

export function cockpitStyleFor(perf: AircraftPerf): CockpitStyle {
  if (perf.avionics === "airliner") return "airliner";
  if (
    perf.id === "f16" ||
    perf.id === "f15" ||
    perf.id === "fa18" ||
    perf.id === "t6texan2" ||
    perf.id === "p51d"
  ) {
    return "fighter";
  }
  return "ga";
}

export interface CockpitInterior {
  root: THREE.Group;
  update: (snap: SimSnapshot, dt: number, jolt: number) => void;
  dispose: () => void;
}

function makeLeatherTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#17191e";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1600; i++) {
      const x = (i * 53) % 128;
      const y = (i * 97) % 128;
      const v = 18 + (i % 14);
      g.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      g.fillRect(x, y, 2, 2);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 4);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeCompassCardTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#101216";
    g.fillRect(0, 0, 256, 64);
    g.fillStyle = "#eef1f6";
    g.font = "bold 20px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    const labels = ["N", "3", "6", "E", "12", "15", "S", "21", "24", "W", "30", "33"];
    labels.forEach((lbl, i) => {
      const x = (i / labels.length) * 256 + 10;
      g.fillText(lbl, x, 34);
      g.fillRect(x - 1, 8, 2, 10);
    });
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeHudReticleTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "#4ade80";
  g.lineWidth = 3;
  // Flight path marker (center circle + wings + tail)
  g.beginPath();
  g.arc(128, 128, 12, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(96, 128);
  g.lineTo(116, 128);
  g.moveTo(140, 128);
  g.lineTo(160, 128);
  g.moveTo(128, 116);
  g.lineTo(128, 102);
  g.stroke();
  // Pitch ladder bars
  for (const dy of [-52, -26, 26, 52]) {
    const w = Math.abs(dy) === 52 ? 42 : 30;
    g.beginPath();
    g.moveTo(128 - w - 18, 128 + dy);
    g.lineTo(128 - 18, 128 + dy);
    g.moveTo(128 + 18, 128 + dy);
    g.lineTo(128 + w + 18, 128 + dy);
    g.stroke();
  }
  // Heading ticks across top
  for (let x = 44; x <= 212; x += 24) {
    g.beginPath();
    g.moveTo(x, 28);
    g.lineTo(x, 40);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Realistic 3D cockpit interior rendered in camera space:
 * glareshield, warning annunciators, sun visors, overhead switches, windshield pillars/canopy bow,
 * overhead compass, animated yoke/stick, throttle quadrant, flap lever, and trim wheel.
 */
export function createCockpitInterior(perf: AircraftPerf): CockpitInterior {
  const style = cockpitStyleFor(perf);
  const root = new THREE.Group();
  root.name = "cockpit-interior";

  const leatherTex = makeLeatherTexture();
  const compassTex = makeCompassCardTexture();
  const hudTex = style === "fighter" ? makeHudReticleTexture() : null;

  const glareMat = new THREE.MeshStandardMaterial({
    map: leatherTex,
    color: 0x22252c,
    roughness: 0.85,
    metalness: 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: style === "airliner" ? 0x2f3846 : 0x1e2128,
    roughness: 0.55,
    metalness: 0.35,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x525866,
    roughness: 0.35,
    metalness: 0.78,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x15171b,
    roughness: 0.72,
    metalness: 0.15,
  });
  const redKnobMat = new THREE.MeshStandardMaterial({
    color: 0xc92a2a,
    roughness: 0.4,
    metalness: 0.2,
  });
  const blueKnobMat = new THREE.MeshStandardMaterial({
    color: 0x1c7ed6,
    roughness: 0.4,
    metalness: 0.2,
  });

  // Dedicated subtle cockpit interior light so the yoke & glareshield read cleanly even at night
  const dome = new THREE.PointLight(0xffd8a8, 0.7, 3.5);
  dome.position.set(0, 0.35, -0.2);
  root.add(dome);

  // Glareshield (sculpted dash coaming below the windshield)
  const glareW = style === "airliner" ? 1.55 : style === "fighter" ? 0.95 : 1.28;
  const glare = new THREE.Mesh(new THREE.BoxGeometry(glareW, 0.1, 0.42), glareMat);
  glare.position.set(0, -0.43, -0.86);
  glare.rotation.x = 0.06;
  root.add(glare);

  // Rounded visor lip along the top edge of the glareshield
  const lip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, glareW, 12),
    gripMat,
  );
  lip.rotation.z = Math.PI / 2;
  lip.position.set(0, -0.38, -0.66);
  root.add(lip);

  // Lower instrument panel backdrop behind the yoke
  const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(glareW, 0.45, 0.06), trimMat);
  lowerPanel.position.set(0, -0.64, -0.74);
  root.add(lowerPanel);

  // Glareshield Master Warning (red) & Master Caution (amber) annunciators + defrost vents
  const warnMat = new THREE.MeshStandardMaterial({
    color: 0x3b1111,
    emissive: 0xff2b2b,
    emissiveIntensity: 0.05,
    roughness: 0.35,
  });
  const cautMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c0d,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.05,
    roughness: 0.35,
  });
  const warnBtn = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.012), warnMat);
  warnBtn.position.set(-0.24, -0.375, -0.665);
  const cautBtn = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.012), cautMat);
  cautBtn.position.set(-0.195, -0.375, -0.665);
  root.add(warnBtn, cautBtn);

  for (const vx of [-0.22, 0, 0.22]) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.008, 0.032), gripMat);
    vent.position.set(vx, -0.378, -0.82);
    root.add(vent);
  }

  // Windshield pillars & roof/canopy structure
  if (style === "fighter") {
    // Fighter canopy bow & HUD glass combiner
    const bow = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.022, 10, 28, Math.PI),
      trimMat,
    );
    bow.position.set(0, -0.18, -0.78);
    bow.rotation.x = -0.22;
    root.add(bow);

    const hudFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.2, 0.012), metalMat);
    hudFrameL.position.set(-0.12, -0.17, -0.74);
    hudFrameL.rotation.x = 0.25;
    const hudFrameR = hudFrameL.clone();
    hudFrameR.position.x = 0.12;
    const hudGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.19),
      new THREE.MeshBasicMaterial({
        map: hudTex,
        color: 0x38f28a,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    hudGlass.position.set(0, -0.17, -0.74);
    hudGlass.rotation.x = 0.25;
    root.add(hudFrameL, hudFrameR, hudGlass);
  } else {
    // Left & right angled windshield A-pillars + top header
    const postGeo = new THREE.BoxGeometry(0.036, 0.96, 0.04);
    const leftPost = new THREE.Mesh(postGeo, trimMat);
    leftPost.position.set(-glareW * 0.42, 0.04, -0.74);
    leftPost.rotation.z = -0.14;
    leftPost.rotation.x = 0.16;

    const rightPost = new THREE.Mesh(postGeo, trimMat);
    rightPost.position.set(glareW * 0.42, 0.04, -0.74);
    rightPost.rotation.z = 0.14;
    rightPost.rotation.x = 0.16;

    const header = new THREE.Mesh(new THREE.BoxGeometry(glareW * 0.96, 0.055, 0.12), trimMat);
    header.position.set(0, 0.46, -0.72);
    root.add(leftPost, rightPost, header);

    // Translucent tinted sun visors along windshield header
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x101824,
      transparent: true,
      opacity: 0.42,
      roughness: 0.2,
      side: THREE.DoubleSide,
    });
    for (const sx of [-0.28, 0.32]) {
      const visor = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.075), visorMat);
      visor.position.set(sx, 0.415, -0.72);
      visor.rotation.x = 0.25;
      root.add(visor);
    }

    // Overhead switch panel backlit toggles (airliner & GA)
    const switchLedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (let i = 0; i < 6; i++) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 0.012), i % 2 === 0 ? switchLedMat : metalMat);
      sw.position.set(-0.2 + i * 0.045, 0.435, -0.68);
      root.add(sw);
    }

    if (style === "airliner") {
      // Airliner thick center windshield divider post
      const centerPost = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.9, 0.04), trimMat);
      centerPost.position.set(0.24, 0.04, -0.82);
      centerPost.rotation.x = 0.18;
      root.add(centerPost);
    } else {
      // GA thin center windshield strip
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.88, 0.008), trimMat);
      strip.position.set(0.18, 0.04, -0.86);
      strip.rotation.x = 0.16;
      root.add(strip);
    }
  }

  // Magnetic whiskey compass mounted above glareshield (GA & Airliner)
  const compassCardMat = new THREE.MeshBasicMaterial({ map: compassTex });
  if (style !== "fighter") {
    const compHousing = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.046, 0.055), gripMat);
    compHousing.position.set(0.18, 0.41, -0.82);
    const compFace = new THREE.Mesh(new THREE.PlaneGeometry(0.052, 0.022), compassCardMat);
    compFace.position.set(0.18, 0.41, -0.791);
    const lubber = new THREE.Mesh(
      new THREE.BoxGeometry(0.003, 0.024, 0.003),
      new THREE.MeshBasicMaterial({ color: 0xffc947 }),
    );
    lubber.position.set(0.18, 0.41, -0.789);
    root.add(compHousing, compFace, lubber);
  }

  // Animated control yoke (GA/Airliner) or fighter stick
  const yokeGroup = new THREE.Group();
  if (style === "fighter") {
    yokeGroup.position.set(0, -0.5, -0.52);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.28, 10), gripMat);
    stick.position.y = 0.14;
    const topGrip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.06, 0.045), gripMat);
    topGrip.position.set(0, 0.27, 0);
    const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.025, 0.02), redKnobMat);
    trigger.position.set(0, 0.28, -0.022);
    yokeGroup.add(stick, topGrip, trigger);
  } else {
    yokeGroup.position.set(-0.14, -0.39, -0.54);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 10), metalMat);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = -0.17;
    const hub = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.03), gripMat);
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.028, 0.024), gripMat);
    leftBar.position.set(-0.1, -0.01, 0);
    const rightBar = leftBar.clone();
    rightBar.position.x = 0.1;
    const leftHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.017, 0.17, 10), gripMat);
    leftHorn.position.set(-0.155, 0.065, 0);
    leftHorn.rotation.z = 0.08;
    const rightHorn = leftHorn.clone();
    rightHorn.position.x = 0.155;
    rightHorn.rotation.z = -0.08;
    // Push-to-talk red trigger button + electric pitch trim thumb switch + center emblem
    const ptt = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.015, 8), redKnobMat);
    ptt.rotation.x = Math.PI / 2;
    ptt.position.set(-0.155, 0.12, 0.012);
    const trimSw = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.014), metalMat);
    trimSw.position.set(-0.128, 0.11, 0.012);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.008, 12), blueKnobMat);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0, 0, 0.016);
    yokeGroup.add(shaft, hub, leftBar, rightBar, leftHorn, rightHorn, ptt, trimSw, badge);
  }
  root.add(yokeGroup);

  // Throttle quadrant on the right/center
  const throttlePivot = new THREE.Group();
  throttlePivot.position.set(style === "fighter" ? -0.34 : 0.28, -0.46, -0.58);
  const leverCount = Math.min(2, perf.engines);
  for (let i = 0; i < leverCount; i++) {
    const lx = (i - (leverCount - 1) / 2) * 0.032;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 8), metalMat);
    stem.position.set(lx, 0.07, 0);
    const knob = new THREE.Mesh(
      style === "airliner"
        ? new THREE.BoxGeometry(0.038, 0.024, 0.028)
        : new THREE.SphereGeometry(0.018, 10, 10),
      gripMat,
    );
    knob.position.set(lx, 0.14, 0);
    throttlePivot.add(stem, knob);
  }
  if (perf.powerType === "piston" && style === "ga") {
    // Prop (blue) & mixture (red) vernier knobs next to throttle
    const mixKnob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), redKnobMat);
    mixKnob.position.set(0.055, 0.12, 0.01);
    const propKnob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), blueKnobMat);
    propKnob.position.set(0.032, 0.13, 0.005);
    throttlePivot.add(mixKnob, propKnob);
  }
  root.add(throttlePivot);

  // Animated Flap lever & Pitch Trim wheel next to throttle quadrant
  const flapPivot = new THREE.Group();
  flapPivot.position.set(style === "fighter" ? -0.26 : 0.38, -0.47, -0.58);
  const flapStem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.11, 8), metalMat);
  flapStem.position.y = 0.055;
  const flapTip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.022), trimMat);
  flapTip.position.y = 0.11;
  flapPivot.add(flapStem, flapTip);
  root.add(flapPivot);

  const trimWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.018, 16), gripMat);
  trimWheel.rotation.z = Math.PI / 2;
  trimWheel.position.set(style === "fighter" ? -0.41 : 0.20, -0.46, -0.57);
  root.add(trimWheel);

  // Smooth head inertia state
  let headY = 0;
  let headX = 0;
  let rollSmooth = 0;
  let pitchSmooth = 0;
  let throttleSmooth = 0;
  let flapSmooth = 0;

  const baseYokeZ = yokeGroup.position.z;

  function update(snap: SimSnapshot, dt: number, jolt: number) {
    const k = Math.min(1, dt * 10);
    rollSmooth += (snap.controls.aileron - rollSmooth) * k;
    pitchSmooth += (snap.controls.elevator - pitchSmooth) * k;
    throttleSmooth += (snap.controls.throttle - throttleSmooth) * k;
    const maxFlap = perf.flapDetents[perf.flapDetents.length - 1] || 30;
    const flapNorm = snap.aircraft.flapsDeg / maxFlap;
    flapSmooth += (flapNorm - flapSmooth) * k;

    if (style === "fighter") {
      yokeGroup.rotation.z = -rollSmooth * 0.35;
      yokeGroup.rotation.x = -pitchSmooth * 0.28;
    } else {
      yokeGroup.rotation.z = -rollSmooth * 0.95;
      yokeGroup.position.z = baseYokeZ + pitchSmooth * 0.07;
    }
    // Throttle lever sweeps forward (-X rotation) as throttle increases
    throttlePivot.rotation.x = -0.45 + throttleSmooth * 0.9;
    flapPivot.rotation.x = 0.35 - flapSmooth * 0.75;
    trimWheel.rotation.x = snap.controls.trim * 2.4;

    // Master Warning / Caution annunciators blink on stall, overspeed, or engine/gear alert
    const blink = Math.floor(snap.aircraft.simTimeSec * 4) % 2 === 0;
    const warnOn = snap.aircraft.stalled || snap.aircraft.overspeed;
    const cautOn = snap.aircraft.stallWarning || (!snap.aircraft.engineRunning && !snap.aircraft.onGround);
    warnMat.emissiveIntensity = warnOn && blink ? 2.2 : 0.05;
    cautMat.emissiveIntensity = cautOn ? 1.4 : 0.05;

    // Live compass tape offset
    compassTex.offset.x = (snap.indicated.compass % 360) / 360;

    // Dynamic head inertia from G-load, bank, runway rumble, and touchdown jolt
    const gSag = Math.max(-0.035, Math.min(0.035, (1 - snap.aircraft.loadFactor) * 0.025));
    const bankLean = Math.max(-0.025, Math.min(0.025, (snap.aircraft.bank / 60) * 0.02));
    const rumble =
      snap.aircraft.onGround && snap.aircraft.gsKt > 5
        ? Math.sin(snap.aircraft.simTimeSec * 42) * 0.003 * Math.min(1, snap.aircraft.gsKt / 60)
        : 0;
    headY += (gSag + rumble - jolt * 0.045 - headY) * Math.min(1, dt * 14);
    headX += (bankLean - headX) * Math.min(1, dt * 8);
    root.position.set(headX, headY, 0);

    // Adjust dome light for night vs day
    const tod = snap.weather.timeOfDay;
    const isNight = tod < 6.5 || tod > 19;
    dome.intensity = isNight ? 1.15 : 0.45;
  }

  function dispose() {
    leatherTex.dispose();
    compassTex.dispose();
    hudTex?.dispose();
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.geometry?.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else m.material?.dispose();
      }
    });
  }

  return { root, update, dispose };
}