/**
 * Detailed 3D airport buildings (terminals, hangars, control towers, fuel farms, windsocks),
 * nearby procedural 3D town/city skylines with lit night windows, and instanced 3D forests.
 */
import * as THREE from "three";
import type { Airport } from "@/lib/data/types";
import { FT_PER_NM, toRad } from "@/lib/geo";

const M = 0.3048;

function seededRng(seed: number) {
  let s = seed | 0 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    if (s <= 0) s += 2147483646;
    return s / 2147483647;
  };
}

function makeFacadeTextures(
  kind: "glass" | "concrete" | "brick" | "hangar",
  seed: number,
): { map: THREE.CanvasTexture; emissive: THREE.CanvasTexture } {
  const w = 256;
  const h = 256;
  const c = document.createElement("canvas");
  const ec = document.createElement("canvas");
  c.width = ec.width = w;
  c.height = ec.height = h;
  const g = c.getContext("2d")!;
  const eg = ec.getContext("2d")!;
  const rnd = seededRng(seed);
  eg.fillStyle = "#000000";
  eg.fillRect(0, 0, w, h);

  if (kind === "hangar") {
    g.fillStyle = "#bcc2ca";
    g.fillRect(0, 0, w, h);
    // Corrugated metal vertical ribs
    for (let x = 0; x < w; x += 6) {
      g.fillStyle = x % 12 === 0 ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.09)";
      g.fillRect(x, 0, 3, h);
    }
    // Blue accent stripe along upper fascia
    g.fillStyle = "#265382";
    g.fillRect(0, 18, w, 22);
    // Wide sliding hangar door at bottom center
    g.fillStyle = "#5a636e";
    g.fillRect(28, 72, w - 56, h - 72);
    for (let x = 32; x < w - 32; x += 28) {
      g.fillStyle = "rgba(0,0,0,0.28)";
      g.fillRect(x, 72, 2, h - 72);
    }
    // Upper clerestory windows
    for (let x = 22; x < w - 22; x += 24) {
      g.fillStyle = "#2b4257";
      g.fillRect(x, 46, 16, 16);
      eg.fillStyle = "#ffdca8";
      eg.fillRect(x + 1, 47, 14, 14);
    }
  } else if (kind === "glass") {
    g.fillStyle = "#2c3d4f";
    g.fillRect(0, 0, w, h);
    const cols = 8;
    const rows = 10;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r++) {
      // Spandrel floor band
      g.fillStyle = "#1c2630";
      g.fillRect(0, r * ch, w, 5);
      for (let col = 0; col < cols; col++) {
        const v = rnd();
        const b = 105 + Math.round(v * 55);
        g.fillStyle = `rgb(${Math.round(b * 0.62)},${Math.round(b * 0.82)},${b})`;
        g.fillRect(col * cw + 2, r * ch + 6, cw - 4, ch - 8);
        if (rnd() > 0.56) {
          eg.fillStyle = rnd() > 0.35 ? "#ffe2b0" : "#cde8ff";
          eg.fillRect(col * cw + 3, r * ch + 7, cw - 6, ch - 10);
        }
      }
    }
  } else {
    g.fillStyle = kind === "brick" ? "#9c6d59" : "#b8b3a8";
    g.fillRect(0, 0, w, h);
    // Subtle wall grain
    for (let i = 0; i < 600; i++) {
      g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)";
      g.fillRect(rnd() * w, rnd() * h, 6, 3);
    }
    const cols = 6;
    const rows = 8;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r++) {
      // Floor ledge
      g.fillStyle = "rgba(0,0,0,0.14)";
      g.fillRect(0, r * ch, w, 2);
      for (let col = 0; col < cols; col++) {
        const wx = col * cw + 7;
        const wy = r * ch + 7;
        const ww = cw - 14;
        const wh = ch - 13;
        g.fillStyle = "#263442";
        g.fillRect(wx, wy, ww, wh);
        g.fillStyle = "#d9d4c7";
        g.fillRect(wx - 1, wy + wh, ww + 2, 2);
        if (rnd() > 0.62) {
          eg.fillStyle = rnd() > 0.25 ? "#ffd79a" : "#e8f3ff";
          eg.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
        }
      }
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const emissive = new THREE.CanvasTexture(ec);
  emissive.wrapS = emissive.wrapT = THREE.RepeatWrapping;
  emissive.colorSpace = THREE.SRGBColorSpace;
  return { map, emissive };
}

export interface SceneryAssets {
  glassMat: THREE.MeshStandardMaterial;
  concreteMat: THREE.MeshStandardMaterial;
  brickMat: THREE.MeshStandardMaterial;
  hangarMat: THREE.MeshStandardMaterial;
  roofMat: THREE.MeshStandardMaterial;
  trimMat: THREE.MeshStandardMaterial;
  towerCabMat: THREE.MeshStandardMaterial;
  tankMat: THREE.MeshStandardMaterial;
  trunkMat: THREE.MeshStandardMaterial;
  foliageMat: THREE.MeshStandardMaterial;
  setNight: (nightFactor: number) => void;
  dispose: () => void;
}

export function createSceneryAssets(): SceneryAssets {
  const glassTex = makeFacadeTextures("glass", 101);
  const concreteTex = makeFacadeTextures("concrete", 202);
  const brickTex = makeFacadeTextures("brick", 303);
  const hangarTex = makeFacadeTextures("hangar", 404);

  const glassMat = new THREE.MeshStandardMaterial({
    map: glassTex.map,
    emissive: 0xffffff,
    emissiveMap: glassTex.emissive,
    emissiveIntensity: 0.08,
    roughness: 0.22,
    metalness: 0.55,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    map: concreteTex.map,
    emissive: 0xffffff,
    emissiveMap: concreteTex.emissive,
    emissiveIntensity: 0.06,
    roughness: 0.82,
    metalness: 0.05,
  });
  const brickMat = new THREE.MeshStandardMaterial({
    map: brickTex.map,
    emissive: 0xffffff,
    emissiveMap: brickTex.emissive,
    emissiveIntensity: 0.06,
    roughness: 0.88,
    metalness: 0.04,
  });
  const hangarMat = new THREE.MeshStandardMaterial({
    map: hangarTex.map,
    emissive: 0xffffff,
    emissiveMap: hangarTex.emissive,
    emissiveIntensity: 0.08,
    roughness: 0.55,
    metalness: 0.35,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x45494f, roughness: 0.9, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd6dbe2, roughness: 0.6, metalness: 0.2 });
  const towerCabMat = new THREE.MeshStandardMaterial({
    color: 0x16324a,
    emissive: 0x4d7ea8,
    emissiveIntensity: 0.18,
    roughness: 0.15,
    metalness: 0.7,
  });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0xe6e9ee, roughness: 0.45, metalness: 0.35 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4d3a2a, roughness: 0.95 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2f542c, roughness: 0.88 });

  const mats = [glassMat, concreteMat, brickMat, hangarMat, roofMat, trimMat, towerCabMat, tankMat, trunkMat, foliageMat];
  const textures = [
    glassTex.map, glassTex.emissive,
    concreteTex.map, concreteTex.emissive,
    brickTex.map, brickTex.emissive,
    hangarTex.map, hangarTex.emissive,
  ];

  return {
    glassMat,
    concreteMat,
    brickMat,
    hangarMat,
    roofMat,
    trimMat,
    towerCabMat,
    tankMat,
    trunkMat,
    foliageMat,
    setNight(nightFactor: number) {
      const n = Math.max(0, Math.min(1, nightFactor));
      glassMat.emissiveIntensity = 0.06 + n * 1.15;
      concreteMat.emissiveIntensity = 0.04 + n * 0.95;
      brickMat.emissiveIntensity = 0.04 + n * 0.95;
      hangarMat.emissiveIntensity = 0.06 + n * 0.85;
      towerCabMat.emissiveIntensity = 0.15 + n * 1.25;
    },
    dispose() {
      for (const t of textures) t.dispose();
      for (const m of mats) m.dispose();
    },
  };
}

/** Build realistic terminal, pitched-roof hangars, control tower, fuel farm, and windsock. */
export function buildAirportStructures(
  ap: Airport,
  mid: THREE.Vector3,
  right: THREE.Vector3,
  fwd: THREE.Vector3,
  yawRad: number,
  offsetM: number,
  assets: SceneryAssets,
): THREE.Group {
  const g = new THREE.Group();
  const apronCenter = mid.clone().addScaledVector(right, offsetM + 120);

  // Row of 4 detailed hangars with pitched roofs
  const wallGeo = new THREE.BoxGeometry(38, 10, 28);
  const roofGeo = new THREE.ConeGeometry(25, 4.5, 4);
  roofGeo.rotateY(Math.PI / 4);
  for (let i = 0; i < 4; i++) {
    const hGroup = new THREE.Group();
    const walls = new THREE.Mesh(wallGeo, [
      assets.hangarMat, assets.hangarMat, assets.roofMat, assets.roofMat, assets.hangarMat, assets.hangarMat,
    ]);
    walls.position.y = 5;
    const roof = new THREE.Mesh(roofGeo, assets.roofMat);
    roof.scale.set(1.12, 1, 0.85);
    roof.position.y = 12.2;
    hGroup.add(walls, roof);
    const along = (i - 1.5) * 56;
    hGroup.position.copy(apronCenter).addScaledVector(right, 130).addScaledVector(fwd, along);
    hGroup.position.y = mid.y;
    hGroup.rotation.y = yawRad;
    g.add(hGroup);
  }

  // Main airport terminal / FBO building with glass concourse & cantilevered roof
  const term = new THREE.Group();
  const tLen = ap.towered ? 128 : 48;
  const tH = ap.towered ? 14 : 9;
  const tBody = new THREE.Mesh(
    new THREE.BoxGeometry(26, tH, tLen),
    [assets.glassMat, assets.glassMat, assets.roofMat, assets.roofMat, assets.concreteMat, assets.concreteMat],
  );
  tBody.position.y = tH / 2;
  const tCanopy = new THREE.Mesh(new THREE.BoxGeometry(32, 1.2, tLen + 6), assets.trimMat);
  tCanopy.position.y = tH + 0.6;
  const hvac = new THREE.Mesh(new THREE.BoxGeometry(10, 2.5, tLen * 0.45), assets.roofMat);
  hvac.position.y = tH + 2.4;
  term.add(tBody, tCanopy, hvac);
  // Articulated glass-sided passenger jetways + numbered gate markings + apron light masts
  if (ap.towered) {
    const gateOffsets = [-42, -14, 14, 42];
    const standTex = makeGateApronTexture();
    const standMat = new THREE.MeshStandardMaterial({ map: standTex, roughness: 0.88 });
    const tugMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.55 });
    const floodMat = new THREE.MeshBasicMaterial({ color: 0xfff5d6 });
    for (let gi = 0; gi < gateOffsets.length; gi++) {
      const zOff = gateOffsets[gi]!;
      // Rotunda pillar at terminal wall
      const rotunda = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 8.2, 10), assets.trimMat);
      rotunda.position.set(-14.5, 4.1, zOff);
      // Telescoping jetway bridge with glass side windows
      const bridge = new THREE.Mesh(
        new THREE.BoxGeometry(20, 3.2, 3.4),
        [assets.trimMat, assets.trimMat, assets.roofMat, assets.roofMat, assets.glassMat, assets.glassMat],
      );
      bridge.position.set(-24, 5.8, zOff - 2);
      bridge.rotation.y = 0.16;
      // Wheel bogie column under jetway cab
      const bogie = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 4.4, 8), assets.roofMat);
      bogie.position.set(-32.5, 2.2, zOff - 3.4);
      // Aircraft docking accordion cab
      const cab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 3.8), assets.roofMat);
      cab.position.set(-34.2, 5.8, zOff - 3.6);
      // Painted gate stand (yellow lead-in line, T-stop bar, red safety box)
      const stand = new THREE.Mesh(new THREE.PlaneGeometry(32, 24).rotateX(-Math.PI / 2), standMat);
      stand.position.set(-46, 0.14, zOff);
      // Ground support baggage tug parked beside the gate
      const tug = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.8, 2.1), tugMat);
      tug.position.set(-38, 0.9, zOff + 7.5);
      term.add(rotunda, bridge, bogie, cab, stand, tug);

      // Apron floodlight mast every 2 gates
      if (gi % 2 === 0) {
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 18, 6), assets.trimMat);
        mast.position.set(-16, 9, zOff + 14);
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 1.2), floodMat);
        lamp.position.set(-16.5, 18.2, zOff + 14);
        term.add(mast, lamp);
      }
    }
  }
  term.position.copy(apronCenter).addScaledVector(right, 125).addScaledVector(fwd, 175);
  term.position.y = mid.y;
  term.rotation.y = yawRad;
  g.add(term);

  // Fuel farm (2 cylindrical tanks on cradles)
  const fuel = new THREE.Group();
  const tankGeo = new THREE.CylinderGeometry(3.2, 3.2, 14, 14);
  tankGeo.rotateZ(Math.PI / 2);
  for (const dz of [-4.5, 4.5]) {
    const tank = new THREE.Mesh(tankGeo, assets.tankMat);
    tank.position.set(0, 4.2, dz);
    fuel.add(tank);
  }
  fuel.position.copy(apronCenter).addScaledVector(right, 120).addScaledVector(fwd, -170);
  fuel.position.y = mid.y;
  fuel.rotation.y = yawRad;
  g.add(fuel);

  // Windsock near the runway edge
  const sock = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 7.5, 6), assets.trimMat);
  pole.position.y = 3.75;
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.65, 3.2, 8, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6, side: THREE.DoubleSide }),
  );
  cone.rotation.z = -Math.PI / 2;
  cone.position.set(1.7, 7.2, 0);
  sock.add(pole, cone);
  sock.position.copy(mid).addScaledVector(right, offsetM * 0.45).addScaledVector(fwd, -140);
  sock.position.y = mid.y;
  g.add(sock);

  // Detailed Control Tower (if towered)
  if (ap.towered) {
    const tower = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(14, 7, 14), assets.concreteMat);
    base.position.y = 3.5;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 5.2, 26, 8), assets.trimMat);
    shaft.position.y = 19;
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 5.2, 2.2, 8), assets.trimMat);
    deck.position.y = 32.5;
    // Flared angled glass cab
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(9.0, 7.2, 5.4, 8), assets.towerCabMat);
    cab.position.y = 36.2;
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.6, 1.4, 8), assets.roofMat);
    roof.position.y = 39.5;
    const radome = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 8), assets.trimMat);
    radome.position.set(2.2, 41.4, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 8, 6), assets.trimMat);
    mast.position.set(-2.2, 44, 0);
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff3b30 }),
    );
    beacon.position.set(-2.2, 48.2, 0);
    tower.add(base, shaft, deck, cab, roof, radome, mast, beacon);
    const rw0 = ap.runways[0]!;
    const tPos = mid.clone().addScaledVector(right, (rw0.widthFt / 2 + 880) * M);
    tower.position.set(tPos.x, mid.y, tPos.z);
    g.add(tower);
  }

  return g;
}

function makeGateApronTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const g = c.getContext("2d")!;
  g.fillStyle = "#52555c";
  g.fillRect(0, 0, 256, 192);
  // Concrete slab expansion joints
  g.strokeStyle = "rgba(25,27,30,0.35)";
  g.lineWidth = 2;
  for (let x = 0; x < 256; x += 64) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 192);
    g.stroke();
  }
  for (let y = 0; y < 192; y += 64) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y);
    g.stroke();
  }
  // Red safety envelope around stand
  g.strokeStyle = "#dc2626";
  g.lineWidth = 4;
  g.strokeRect(18, 18, 220, 156);
  // Yellow lead-in centerline + T-stop bar
  g.fillStyle = "#facc15";
  g.fillRect(10, 93, 195, 6);
  g.fillRect(200, 64, 7, 64);
  g.fillRect(160, 74, 5, 44);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeRoadTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#34373d";
  g.fillRect(0, 0, 64, 256);
  // White shoulders
  g.fillStyle = "#e2e8f0";
  g.fillRect(4, 0, 2, 256);
  g.fillRect(58, 0, 2, 256);
  // Dashed yellow centerline
  g.fillStyle = "#facc15";
  for (let y = 12; y < 256; y += 48) g.fillRect(30.5, y, 3, 24);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/**
 * Procedural 3D city/town clusters and instanced 3D forests around airports,
 * strictly clear of all runways and approach corridors.
 */
export function buildSurroundingScenery(
  origin: { lat: number; lon: number },
  airports: Airport[],
  terrainElevFt: (lat: number, lon: number) => number,
  toWorld: (lat: number, lon: number, altFt: number) => THREE.Vector3,
  quality: "low" | "medium" | "high",
  assets: SceneryAssets,
): THREE.Group {
  const group = new THREE.Group();
  if (airports.length === 0) return group;

  // Collect runway exclusion boxes in world XZ
  const exclusions: { cx: number; cz: number; ux: number; uz: number; halfLen: number; halfWid: number }[] = [];
  for (const ap of airports) {
    for (const rw of ap.runways) {
      const a = rw.ends[0];
      const b = rw.ends[1];
      const pA = toWorld(a.threshold.lat, a.threshold.lon, 0);
      const pB = toWorld(b.threshold.lat, b.threshold.lon, 0);
      const dx = pB.x - pA.x;
      const dz = pB.z - pA.z;
      const len = Math.hypot(dx, dz) || 1;
      exclusions.push({
        cx: (pA.x + pB.x) * 0.5,
        cz: (pA.z + pB.z) * 0.5,
        ux: dx / len,
        uz: dz / len,
        halfLen: len * 0.5 + 750, // keep final approach clear
        halfWid: rw.widthFt * M * 0.5 + 320,
      });
    }
  }
  const isClear = (wx: number, wz: number) => {
    for (const ex of exclusions) {
      const rx = wx - ex.cx;
      const rz = wz - ex.cz;
      const along = Math.abs(rx * ex.ux + rz * ex.uz);
      const across = Math.abs(-rx * ex.uz + rz * ex.ux);
      if (along < ex.halfLen && across < ex.halfWid) return false;
    }
    return true;
  };

  const bCountPerAp = quality === "high" ? 130 : quality === "medium" ? 80 : 35;
  const tCountPerAp = quality === "high" ? 260 : quality === "medium" ? 150 : 60;
  const maxB = Math.min(600, airports.length * bCountPerAp);
  const maxT = Math.min(1200, airports.length * tCountPerAp);

  const glassMatrices: THREE.Matrix4[] = [];
  const concreteMatrices: THREE.Matrix4[] = [];
  const brickMatrices: THREE.Matrix4[] = [];
  const roofMatrices: THREE.Matrix4[] = [];
  const trunkMatrices: THREE.Matrix4[] = [];
  const canopyMatrices: THREE.Matrix4[] = [];
  const canopyColors: THREE.Color[] = [];

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const vPos = new THREE.Vector3();
  const vScale = new THREE.Vector3();
  const upAxis = new THREE.Vector3(0, 1, 0);

  const latLonFromXZ = (wx: number, wz: number) => ({
    lat: origin.lat + (-wz / M) / (60 * FT_PER_NM),
    lon: origin.lon + (wx / M) / (60 * FT_PER_NM * Math.cos(toRad(origin.lat))),
  });

  for (const ap of airports.slice(0, 5)) {
    const c = toWorld(ap.lat, ap.lon, 0);
    const rnd = seededRng(Math.round(Math.abs(ap.lat * 1000 + ap.lon * 1000)) + 17);

    // Pick a town/downtown cluster offset 1.8–3.2 km from the airport
    const townAng = rnd() * Math.PI * 2;
    const townDist = 1700 + rnd() * 1400;
    const townX = c.x + Math.cos(townAng) * townDist;
    const townZ = c.z + Math.sin(townAng) * townDist;

    // Paved 2-lane access highway connecting the airport perimeter to the town center
    const roadLen = Math.max(400, townDist - 420);
    const rMidX = c.x + Math.cos(townAng) * (360 + roadLen * 0.5);
    const rMidZ = c.z + Math.sin(townAng) * (360 + roadLen * 0.5);
    if (isClear(rMidX, rMidZ)) {
      const rll = latLonFromXZ(rMidX, rMidZ);
      const rElevM = terrainElevFt(rll.lat, rll.lon) * M - 0.85;
      const roadTex = makeRoadTexture();
      roadTex.repeat.set(1, roadLen / 40);
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(14, roadLen).rotateX(-Math.PI / 2),
        new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.9 }),
      );
      road.position.set(rMidX, rElevM, rMidZ);
      road.rotation.y = Math.atan2(townX - c.x, townZ - c.z);
      group.add(road);
    }

    for (let i = 0; i < bCountPerAp && glassMatrices.length + concreteMatrices.length + brickMatrices.length < maxB; i++) {
      const inDowntown = i < bCountPerAp * 0.45;
      const spread = inDowntown ? 950 : 2800;
      const bx = (inDowntown ? townX : c.x) + (rnd() - 0.5) * 2 * spread;
      const bz = (inDowntown ? townZ : c.z) + (rnd() - 0.5) * 2 * spread;
      if (!isClear(bx, bz)) continue;
      const ll = latLonFromXZ(bx, bz);
      const elevM = terrainElevFt(ll.lat, ll.lon) * M - 1.2;
      const distToCore = Math.hypot(bx - townX, bz - townZ);
      const coreFactor = Math.max(0, 1 - distToCore / 900);
      const isTower = ap.towered && coreFactor > 0.45 && rnd() > 0.42;
      const w = isTower ? 22 + rnd() * 24 : 14 + rnd() * 26;
      const d = isTower ? 22 + rnd() * 24 : 14 + rnd() * 26;
      const h = isTower
        ? 38 + coreFactor * 75 + rnd() * 40
        : 8 + coreFactor * 22 + rnd() * 16;
      q.setFromAxisAngle(upAxis, rnd() * Math.PI * 0.5);
      vPos.set(bx, elevM + h * 0.5, bz);
      vScale.set(w, h, d);
      m.compose(vPos, q, vScale);
      if (isTower) glassMatrices.push(m.clone());
      else if (rnd() > 0.45) concreteMatrices.push(m.clone());
      else brickMatrices.push(m.clone());

      // Rooftop mechanical penthouse on taller buildings
      if (h > 22) {
        vPos.set(bx, elevM + h + 1.8, bz);
        vScale.set(w * 0.42, 3.6, d * 0.42);
        m.compose(vPos, q, vScale);
        roofMatrices.push(m.clone());
      }
    }

    // 3D Trees in clusters around the airport & countryside
    for (let i = 0; i < tCountPerAp && trunkMatrices.length < maxT; i++) {
      const ang = rnd() * Math.PI * 2;
      const dist = 420 + rnd() * 3400;
      const tx = c.x + Math.cos(ang) * dist;
      const tz = c.z + Math.sin(ang) * dist;
      if (!isClear(tx, tz)) continue;
      const ll = latLonFromXZ(tx, tz);
      const elevM = terrainElevFt(ll.lat, ll.lon) * M - 1.2;
      const th = 9 + rnd() * 11;
      const rad = 3.2 + rnd() * 3.4;
      q.identity();
      vPos.set(tx, elevM + th * 0.22, tz);
      vScale.set(rad * 0.18, th * 0.44, rad * 0.18);
      m.compose(vPos, q, vScale);
      trunkMatrices.push(m.clone());

      vPos.set(tx, elevM + th * 0.65, tz);
      vScale.set(rad, th * 0.72, rad);
      m.compose(vPos, q, vScale);
      canopyMatrices.push(m.clone());
      const shade = 0.78 + rnd() * 0.42;
      canopyColors.push(new THREE.Color(0.22 * shade, 0.4 * shade, 0.19 * shade));
    }
  }

  const addInstanced = (geo: THREE.BufferGeometry, mat: THREE.Material, matrices: THREE.Matrix4[], colors?: THREE.Color[]) => {
    if (matrices.length === 0) return;
    const inst = new THREE.InstancedMesh(geo, mat, matrices.length);
    for (let i = 0; i < matrices.length; i++) {
      inst.setMatrixAt(i, matrices[i]!);
      if (colors?.[i]) inst.setColorAt(i, colors[i]!);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    group.add(inst);
  };

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  addInstanced(boxGeo, assets.glassMat, glassMatrices);
  addInstanced(boxGeo, assets.concreteMat, concreteMatrices);
  addInstanced(boxGeo, assets.brickMat, brickMatrices);
  addInstanced(boxGeo, assets.roofMat, roofMatrices);

  const trunkGeo = new THREE.CylinderGeometry(0.4, 0.7, 1, 5);
  const canopyGeo = new THREE.ConeGeometry(1, 1, 6);
  addInstanced(trunkGeo, assets.trunkMat, trunkMatrices);
  addInstanced(canopyGeo, assets.foliageMat, canopyMatrices, canopyColors);

  return group;
}