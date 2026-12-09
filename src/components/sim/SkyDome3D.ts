/**
 * Procedural atmospheric sky dome for Three.js with Rayleigh/Mie horizon scattering,
 * sun disc + aureole, golden-hour tinting, and night starfield.
 */
import * as THREE from "three";

const VERT = /* glsl */ `
varying vec3 vWorldDir;
void main() {
  vWorldDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAG = /* glsl */ `
varying vec3 vWorldDir;
uniform vec3 uSunDir;
uniform float uDay;
uniform float uOvercast;

float hash31(vec3 p) {
  p = fract(p * vec3(443.897, 441.423, 437.195));
  p += dot(p, p.yzx + 19.19);
  return fract((p.x + p.y) * p.z);
}

void main() {
  vec3 dir = normalize(vWorldDir);
  float h = clamp(dir.y, -0.2, 1.0);
  float up = max(h, 0.0);
  float sunEl = uSunDir.y;
  float twilight = smoothstep(-0.18, 0.05, sunEl) * (1.0 - smoothstep(0.08, 0.38, sunEl));

  // Zenith and horizon colors across day / twilight / night
  vec3 dayZenith = mix(vec3(0.16, 0.42, 0.78), vec3(0.46, 0.52, 0.59), uOvercast);
  vec3 dayHorizon = mix(vec3(0.68, 0.82, 0.95), vec3(0.68, 0.72, 0.76), uOvercast);
  vec3 duskZenith = vec3(0.14, 0.20, 0.40);
  vec3 duskHorizon = vec3(0.95, 0.50, 0.24);
  vec3 nightZenith = vec3(0.015, 0.025, 0.055);
  vec3 nightHorizon = vec3(0.05, 0.075, 0.13);

  vec3 zenith = mix(nightZenith, dayZenith, uDay);
  vec3 horizon = mix(nightHorizon, dayHorizon, uDay);
  zenith = mix(zenith, duskZenith, twilight * 0.85);
  horizon = mix(horizon, duskHorizon, twilight * (1.0 - uOvercast * 0.55));

  // Rayleigh vertical gradient + horizon haze band
  float grad = pow(1.0 - up, 2.6);
  vec3 col = mix(zenith, horizon, grad);

  // Below-horizon ground bounce so there's never a hard seam
  if (h < 0.0) {
    vec3 groundBounce = horizon * 0.55;
    col = mix(horizon, groundBounce, smoothstep(0.0, -0.18, h));
  }

  // Mie forward scattering + solar disc
  float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
  float mieGlow = pow(sunDot, 7.0) * 0.35 + pow(sunDot, 48.0) * 0.55;
  vec3 sunCol = mix(vec3(1.0, 0.52, 0.22), vec3(1.0, 0.96, 0.88), smoothstep(0.0, 0.32, sunEl));
  float sunVis = smoothstep(-0.08, 0.04, sunEl) * (1.0 - uOvercast * 0.85);
  col += sunCol * mieGlow * sunVis;
  float disc = smoothstep(0.9991, 0.9997, sunDot) * sunVis;
  col += vec3(2.4, 2.2, 1.9) * disc;

  // Subtle night stars above horizon
  float nightAmt = (1.0 - uDay) * (1.0 - uOvercast * 0.9) * smoothstep(0.04, 0.22, up);
  if (nightAmt > 0.02) {
    vec3 cell = floor(dir * 240.0);
    float rnd = hash31(cell);
    if (rnd > 0.9955) {
      float b = (rnd - 0.9955) / 0.0045;
      col += vec3(0.85, 0.92, 1.0) * b * nightAmt * 0.95;
    }
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

export interface SkyDome {
  mesh: THREE.Mesh;
  update: (camPos: THREE.Vector3, sunDir: THREE.Vector3, dayF: number, overcast: boolean) => void;
  dispose: () => void;
}

export function createSkyDome(): SkyDome {
  const geo = new THREE.SphereGeometry(95000, 32, 20);
  const uniforms = {
    uSunDir: { value: new THREE.Vector3(0.4, 0.7, -0.5).normalize() },
    uDay: { value: 1 },
    uOvercast: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return {
    mesh,
    update(camPos, sunDir, dayF, overcast) {
      mesh.position.copy(camPos);
      uniforms.uSunDir.value.copy(sunDir).normalize();
      uniforms.uDay.value = dayF;
      uniforms.uOvercast.value = overcast ? 1 : 0;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}