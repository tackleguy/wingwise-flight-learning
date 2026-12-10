/**
 * Procedural airport ground details (mowed grass infield, parallel taxiway with yellow centerlines,
 * connector taxiways with hold-short bars, concrete gate apron with safety boxes, and paved 2-lane
 * access road) drawn as one terrain-hugging decal mesh per airport.
 */
import { Cartesian3, type Cartesian4, type Matrix4 } from "cesium";
import { Mesh, type GlContext, type UniformMap } from "./gl";

/** 0 = parallel taxiway, 1 = connector w/ hold-short, 2 = concrete gate apron, 3 = mowed grass infield, 4 = 2-lane road */
export type GroundKind = 0 | 1 | 2 | 3 | 4;

export interface GroundStrip {
  x: number;
  y: number;
  z: number;
  angleRad: number;
  w: number;
  d: number;
  kind: GroundKind;
}

const VS = /* glsl */ `
in vec3 position;
in vec2 uv;
in vec4 meta; // w, d, kind, unused
out vec2 v_uv;
out vec4 v_meta;
out float v_day;
out float v_dist;

void main() {
  vec3 p = position + vec3(0.0, 0.0, 0.04);
  vec4 pe = czm_modelView * vec4(p, 1.0);
  float d = length(pe.xyz);
  float bias = 0.025 * smoothstep(200.0, 6000.0, d) + 0.00018;
  gl_Position = czm_projection * vec4(pe.xyz * (1.0 - bias), 1.0);
  czm_vertexLogDepth();
  v_uv = uv;
  v_meta = meta;
  v_dist = d;
  vec3 up = normalize(czm_normal * vec3(0.0, 0.0, 1.0));
  v_day = clamp(czm_getLambertDiffuse(czm_lightDirectionEC, up) * 7.14, 0.0, 1.0);
}
`;

const FS = /* glsl */ `
in vec2 v_uv;
in vec4 v_meta;
in float v_day;
in float v_dist;
uniform vec4 u_env; // x: night brightness

float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  float hw = v_meta.x * 0.5;
  float hd = v_meta.y * 0.5;
  float kind = v_meta.z;
  float u = v_uv.x; // across width (-hw..hw)
  float v = v_uv.y; // along depth (-hd..hd)
  float au = abs(u);
  float av = abs(v);

  // Soft edge feather so decals blend seamlessly into satellite imagery
  float edgeU = 1.0 - smoothstep(hw - 1.2, hw, au);
  float edgeV = 1.0 - smoothstep(hd - 1.2, hd, av);
  float alpha = edgeU * edgeV;
  if (alpha < 0.01) discard;

  float grain = (hash2(floor(v_uv * 2.5)) - 0.5) * 0.05;
  vec3 col = vec3(0.18);
  vec3 yellow = vec3(0.92, 0.74, 0.14);
  vec3 white = vec3(0.92, 0.93, 0.94);
  vec3 red = vec3(0.78, 0.18, 0.16);

  if (kind < 0.5) {
    // Parallel taxiway: weathered dark asphalt + yellow centerline + double yellow edge stripes
    col = vec3(0.19, 0.20, 0.21) + grain;
    float center = 1.0 - smoothstep(0.14, 0.26, au);
    float edge1 = 1.0 - smoothstep(0.10, 0.20, abs(au - (hw - 1.4)));
    float edge2 = 1.0 - smoothstep(0.10, 0.20, abs(au - (hw - 1.85)));
    col = mix(col, yellow, clamp(center + edge1 + edge2, 0.0, 1.0));
  } else if (kind < 1.5) {
    // Connector taxiway: yellow centerline + FAA hold-short bars near runway side
    col = vec3(0.19, 0.20, 0.21) + grain;
    float center = 1.0 - smoothstep(0.14, 0.26, av);
    col = mix(col, yellow, center);
    float hs = u + hw * 0.42;
    float bar1 = 1.0 - smoothstep(0.12, 0.24, abs(hs));
    float bar2 = 1.0 - smoothstep(0.12, 0.24, abs(hs - 0.55));
    float dash = step(0.45, fract(v * 0.35));
    float bar3 = (1.0 - smoothstep(0.12, 0.24, abs(hs - 1.15))) * dash;
    float bar4 = (1.0 - smoothstep(0.12, 0.24, abs(hs - 1.70))) * dash;
    float holdMask = step(av, hd - 1.2) * clamp(bar1 + bar2 + bar3 + bar4, 0.0, 1.0);
    col = mix(col, yellow, holdMask);
  } else if (kind < 2.5) {
    // Concrete gate apron: expansion joints + red safety boxes + yellow lead-in & T-stop
    col = vec3(0.56, 0.57, 0.55) + grain * 0.8;
    float jx = 1.0 - smoothstep(0.06, 0.14, abs(fract(u / 7.5) - 0.5) * 7.5);
    float jy = 1.0 - smoothstep(0.06, 0.14, abs(fract(v / 7.5) - 0.5) * 7.5);
    col *= 1.0 - 0.14 * clamp(jx + jy, 0.0, 1.0);
    float bayV = mod(v + 14.0, 28.0) - 14.0;
    float lead = (1.0 - smoothstep(0.14, 0.26, abs(bayV))) * step(au, hw - 5.0);
    float stopBar = (1.0 - smoothstep(0.16, 0.28, abs(u))) * step(abs(bayV), 2.4);
    float boxSide = (1.0 - smoothstep(0.12, 0.22, abs(abs(bayV) - 9.0))) * step(au, hw - 4.0);
    col = mix(col, yellow, clamp(lead + stopBar, 0.0, 1.0));
    col = mix(col, red, boxSide * 0.85);
  } else if (kind < 3.5) {
    // Mowed grass infield: alternating mowing bands + natural blade variation
    float stripe = sin(v * 0.42) * 0.5 + 0.5;
    float patchN = hash2(floor(v_uv * 0.18));
    vec3 g1 = vec3(0.24, 0.40, 0.18);
    vec3 g2 = vec3(0.29, 0.46, 0.21);
    col = mix(g1, g2, stripe * 0.65 + patchN * 0.35) + grain * 0.7;
    // Fine cut blades and dry patches fade out before they can shimmer in the distance.
    float close = 1.0 - smoothstep(70.0, 420.0, v_dist);
    vec2 bladeCell = floor(v_uv * 14.0);
    vec2 bladeUv = fract(v_uv * 14.0);
    float blade = (1.0 - smoothstep(0.05, 0.20, abs(bladeUv.x - 0.5))) * smoothstep(0.08, 0.45, bladeUv.y);
    col += (hash2(bladeCell) - 0.45) * blade * close * 0.12;
    float dry = smoothstep(0.86, 0.99, hash2(floor(v_uv * 0.06)));
    col = mix(col, vec3(0.42, 0.42, 0.22), dry * 0.35);
    alpha *= 0.96;
  } else {
    // Paved 2-lane access road: dark asphalt + dashed yellow center + solid white edges
    col = vec3(0.17, 0.18, 0.19) + grain;
    float dash = step(0.45, fract(v * 0.08));
    float center = (1.0 - smoothstep(0.10, 0.20, au)) * dash;
    float edgeL = 1.0 - smoothstep(0.10, 0.20, abs(au - (hw - 1.0)));
    col = mix(col, yellow, center);
    col = mix(col, white, edgeL * 0.9);
  }

  float light = mix(u_env.x, 1.0, v_day);
  float distFade = 1.0 - smoothstep(5500.0, 11000.0, v_dist);
  out_FragColor = vec4(col * light, alpha * distFade);
}
`;

const FLOATS = 9; // pos(3) + uv(2) + meta(4)

export function createAirportGroundMesh(
  context: GlContext,
  modelMatrix: Matrix4,
  strips: GroundStrip[],
  env: Cartesian4,
): Mesh | null {
  if (!strips.length) return null;
  const verts = new Float32Array(strips.length * 4 * FLOATS);
  const indices = new Uint16Array(strips.length * 6);
  let v = 0;
  let ix = 0;
  let radius = 150;

  for (const s of strips) {
    const hw = s.w * 0.5;
    const hd = s.d * 0.5;
    const ca = Math.cos(s.angleRad);
    const sa = Math.sin(s.angleRad);
    const corners: readonly [number, number][] = [
      [-hw, -hd],
      [hw, -hd],
      [hw, hd],
      [-hw, hd],
    ];
    const base = v;
    for (const [lu, lv] of corners) {
      const gx = s.x + lu * ca - lv * sa;
      const gy = s.y + lu * sa + lv * ca;
      const o = v * FLOATS;
      verts[o] = gx;
      verts[o + 1] = gy;
      verts[o + 2] = s.z;
      verts[o + 3] = lu;
      verts[o + 4] = lv;
      verts[o + 5] = s.w;
      verts[o + 6] = s.d;
      verts[o + 7] = s.kind;
      verts[o + 8] = 0;
      v++;
    }
    indices[ix++] = base;
    indices[ix++] = base + 1;
    indices[ix++] = base + 2;
    indices[ix++] = base;
    indices[ix++] = base + 2;
    indices[ix++] = base + 3;
    radius = Math.max(radius, Math.hypot(s.x, s.y) + Math.hypot(hw, hd));
  }

  const uniforms: UniformMap = { u_env: () => env };
  return new Mesh(context, {
    vertices: verts.subarray(0, v * FLOATS),
    attributes: [
      { name: "position", components: 3 },
      { name: "uv", components: 2 },
      { name: "meta", components: 4 },
    ],
    indices: indices.subarray(0, ix),
    vertexShader: VS,
    fragmentShader: FS,
    uniforms,
    modelMatrix,
    localCenter: new Cartesian3(0, 0, 0),
    radius: radius + 200,
    mode: "decal",
  });
}

/** Close-range crossed grass tufts, kept in one small draw call per airport. */
export function createGrassTuftsMesh(context: GlContext, modelMatrix: Matrix4, strips: GroundStrip[], env: Cartesian4): Mesh | null {
  const grass = strips.filter(s => s.kind === 3);
  if (!grass.length) return null;
  const vertices: number[] = [], indices: number[] = [];
  let seed = 731;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  let radius = 150;
  for (const s of grass) {
    const count = Math.min(600, Math.round(s.w * s.d / 24));
    for (let i = 0; i < count; i++) {
      const u = (rand() - 0.5) * Math.max(0, s.w - 4), v = (rand() - 0.5) * Math.max(0, s.d - 4);
      const ca = Math.cos(s.angleRad), sa = Math.sin(s.angleRad);
      const x = s.x + u * ca - v * sa, y = s.y + u * sa + v * ca;
      const height = 0.12 + rand() * 0.22, width = 0.08 + rand() * 0.08;
      radius = Math.max(radius, Math.hypot(x, y));
      for (let cross = 0; cross < 2; cross++) {
        const angle = cross * Math.PI / 2 + rand() * 0.3, dx = Math.cos(angle) * width, dy = Math.sin(angle) * width;
        const base = vertices.length / 5;
        vertices.push(x - dx, y - dy, s.z + 0.03, 0, 0, x + dx, y + dy, s.z + 0.03, 1, 0, x + dx, y + dy, s.z + height, 1, 1, x - dx, y - dy, s.z + height, 0, 1);
        indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
  }
  return new Mesh(context, {
    vertices: new Float32Array(vertices), indices: new Uint16Array(indices), attributes: [{ name: "position", components: 3 }, { name: "uv", components: 2 }],
    vertexShader: `in vec3 position; in vec2 uv; out vec2 v_uv; out float v_dist; uniform vec4 u_env; void main(){ vec3 p=position; p.x += sin(u_env.y*1.5+position.x*0.2)*uv.y*0.025; vec4 pe=czm_modelView*vec4(p,1.0); v_dist=length(pe.xyz); v_uv=uv; gl_Position=czm_projection*pe; czm_vertexLogDepth(); }`,
    fragmentShader: `in vec2 v_uv; in float v_dist; uniform vec4 u_env; void main(){ if(v_dist>240.0 || abs(v_uv.x-0.5) > (1.0-v_uv.y)*0.5) discard; vec3 col=mix(vec3(0.12,0.25,0.07),vec3(0.38,0.52,0.18),v_uv.y); float day=clamp(czm_lightDirectionWC.z*0.5+0.5,0.0,1.0); out_FragColor=vec4(col*max(u_env.x,day),1.0); }`,
    uniforms: { u_env: () => env }, modelMatrix, localCenter: new Cartesian3(0, 0, 0), radius: radius + 10, mode: "solid",
  });
}