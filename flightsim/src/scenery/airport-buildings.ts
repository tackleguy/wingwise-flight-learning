/**
 * Procedural 3D airport buildings (control tower, terminal/FBO, hangars) built in the airport's
 * local frame and shaded with the architectural building shader (windows, glass reflections,
 * night glow). Guarantees every airport has recognizable 3D structures immediately on spawn.
 */
import { Cartesian3, type Cartesian4, type Matrix4 } from "cesium";
import { BUILDING_FS, BUILDING_VS } from "./buildings";
import { Mesh, type GlContext, type UniformMap } from "./gl";

export interface AirportBuildingPlacement {
  /** Local ENU center of the building base (metres). */
  x: number;
  y: number;
  z: number;
  /** Orientation angle (radians, 0 = aligned with +E/+N). */
  angleRad: number;
  /** Width (m), depth (m), height (m). */
  w: number;
  d: number;
  h: number;
  /** Architectural style 0..1 (<0.65 glass/office, >0.76 hangar). */
  style: number;
  rgb: readonly [number, number, number];
}

const FLOATS = 11;

/** Build one combined Mesh for all placed airport boxes (tower base, shaft, cab, terminal, hangars). */
export function createAirportBuildingsMesh(
  context: GlContext,
  modelMatrix: Matrix4,
  boxes: AirportBuildingPlacement[],
  env: Cartesian4,
): Mesh | null {
  if (!boxes.length) return null;
  const vertsPerBox = 20; // 4 walls * 4 + 4 roof
  const idxPerBox = 30; // 4 walls * 6 + 2 roof tris * 3
  const buffer = new ArrayBuffer(boxes.length * vertsPerBox * FLOATS * 4);
  const fl = new Float32Array(buffer);
  const u8 = new Uint8Array(buffer);
  const indices = new Uint16Array(boxes.length * idxPerBox);
  let v = 0;
  let ix = 0;
  let radius = 100;

  const put = (
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    fu: number,
    fv: number,
    fh: number,
    fstyle: number,
    rgb: readonly [number, number, number],
    dim: number,
  ) => {
    const o = v * FLOATS;
    fl[o] = x;
    fl[o + 1] = y;
    fl[o + 2] = z;
    fl[o + 3] = nx;
    fl[o + 4] = ny;
    fl[o + 5] = nz;
    fl[o + 6] = fu;
    fl[o + 7] = fv;
    fl[o + 8] = fh;
    fl[o + 9] = fstyle;
    const b = (o + 10) * 4;
    u8[b] = rgb[0] * dim;
    u8[b + 1] = rgb[1] * dim;
    u8[b + 2] = rgb[2] * dim;
    u8[b + 3] = 255;
    return v++;
  };

  for (const b of boxes) {
    const hw = b.w * 0.5;
    const hd = b.d * 0.5;
    const ca = Math.cos(b.angleRad);
    const sa = Math.sin(b.angleRad);
    const localCorners: readonly [number, number][] = [
      [-hw, -hd],
      [hw, -hd],
      [hw, hd],
      [-hw, hd],
    ];
    const corners: [number, number][] = localCorners.map(([lx, ly]) => [
      b.x + lx * ca - ly * sa,
      b.y + lx * sa + ly * ca,
    ]);

    const z0 = b.z - 0.6;
    const z1 = b.z + b.h;
    const hWall = Math.max(3, z1 - z0);
    radius = Math.max(radius, Math.hypot(b.x, b.y) + Math.hypot(hw, hd) + b.h);

    let uCursor = 0;
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const [x0, y0] = corners[i]!;
      const [x1, y1] = corners[j]!;
      const ex = x1 - x0;
      const ey = y1 - y0;
      const len = Math.hypot(ex, ey) || 1;
      const nx = ey / len;
      const ny = -ex / len;
      const i0 = put(x0, y0, z0, nx, ny, 0, uCursor, 0, hWall, b.style, b.rgb, 1);
      const i1 = put(x1, y1, z0, nx, ny, 0, uCursor + len, 0, hWall, b.style, b.rgb, 1);
      const i2 = put(x1, y1, z1, nx, ny, 0, uCursor + len, hWall, hWall, b.style, b.rgb, 1);
      const i3 = put(x0, y0, z1, nx, ny, 0, uCursor, hWall, hWall, b.style, b.rgb, 1);
      uCursor += len;
      indices[ix++] = i0;
      indices[ix++] = i1;
      indices[ix++] = i2;
      indices[ix++] = i0;
      indices[ix++] = i2;
      indices[ix++] = i3;
    }
    // Roof
    const r0 = put(corners[0]![0], corners[0]![1], z1, 0, 0, 1, -1, corners[0]![0], corners[0]![1], b.style, b.rgb, 0.8);
    const r1 = put(corners[1]![0], corners[1]![1], z1, 0, 0, 1, -1, corners[1]![0], corners[1]![1], b.style, b.rgb, 0.8);
    const r2 = put(corners[2]![0], corners[2]![1], z1, 0, 0, 1, -1, corners[2]![0], corners[2]![1], b.style, b.rgb, 0.8);
    const r3 = put(corners[3]![0], corners[3]![1], z1, 0, 0, 1, -1, corners[3]![0], corners[3]![1], b.style, b.rgb, 0.8);
    indices[ix++] = r0;
    indices[ix++] = r1;
    indices[ix++] = r2;
    indices[ix++] = r0;
    indices[ix++] = r2;
    indices[ix++] = r3;
  }

  const uniforms: UniformMap = { u_env: () => env };
  return new Mesh(context, {
    vertices: fl.subarray(0, v * FLOATS),
    attributes: [
      { name: "position", components: 3 },
      { name: "normal", components: 3 },
      { name: "facade", components: 4 },
      { name: "color", components: 4, type: "ubyte" },
    ],
    indices: indices.subarray(0, ix),
    vertexShader: BUILDING_VS,
    fragmentShader: BUILDING_FS,
    uniforms,
    modelMatrix,
    localCenter: new Cartesian3(0, 0, 0),
    radius: radius + 200,
    mode: "solid",
  });
}