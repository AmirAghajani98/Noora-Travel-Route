import * as THREE from 'three';
import { GROWTH_COLORS, smoothstep } from '@/components/growth-network/config/scene-settings';
import type { GrowthMaterialLibrary } from '@/components/growth-network/materials';
import { ECOSYSTEM_CENTER, JOURNEY_PATH_POINTS } from './config/journey-stages';

export interface JourneyPathHandle {
  readonly group: THREE.Group;
  readonly curve: THREE.CatmullRomCurve3;
  update(progress: number, elapsed: number, reducedMotion: boolean): void;
  dispose(): void;
}

// Pre-allocated zero-GC scratch objects
const _pos = new THREE.Vector3();
const _nextPos = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _lookMat = new THREE.Matrix4();
const _scale = new THREE.Vector3();
const _matrix = new THREE.Matrix4();

// Cinematic dual-tone circular tunnel palette (Cool Ice-Cyan + Warm Amber -> Summit Cyan/Violet)
const _coolCyanNeon = new THREE.Color(0x38bdf8);
const _coolCyanCore = new THREE.Color(0xe0f2fe);
const _warmAmberNeon = new THREE.Color(0xf59e0b);
const _warmAmberCore = new THREE.Color(0xfef3c7);
const _summitVioletNeon = new THREE.Color(GROWTH_COLORS.violetHex);
const _summitVioletCore = new THREE.Color(0xe9d5ff);
const _summitCyanNeon = new THREE.Color(GROWTH_COLORS.cyanHex);
const _summitCyanCore = new THREE.Color(0xcffafe);

const _leftGlowScratch = new THREE.Color();
const _leftCoreScratch = new THREE.Color();
const _rightGlowScratch = new THREE.Color();
const _rightCoreScratch = new THREE.Color();

const PULSE_GLSL_HELPER = /* glsl */ `
float pulseWave(float u, float t, float freq, float speed, float phase) {
  float c1 = fract(u * freq - t * speed + phase);
  float head1 = smoothstep(0.95, 0.85, c1);
  float tail1 = pow(smoothstep(0.24, 0.85, c1), 2.35);
  float p1 = tail1 * head1;

  float c2 = fract(u * (freq * 1.75) - t * (speed * 1.28) + phase + 0.53);
  float head2 = smoothstep(0.94, 0.84, c2);
  float tail2 = pow(smoothstep(0.38, 0.84, c2), 2.8);
  float p2 = tail2 * head2 * 0.42;

  return clamp(p1 + p2, 0.0, 1.25);
}
`;

/**
 * Procedural GLSL volumetric-feel cloud/mist floor shader with drifting domain-warped fBM,
 * soft wispy edges (zero hard slab borders), and subtle light spill from the flanking neon pulses.
 */
function createCloudFloorShaderMaterial(options: {
  opacity: number;
  scale: number;
  driftSpeed: number;
  railUvLeft: number;
  railUvRight: number;
  additive: boolean;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: options.opacity },
      uScale: { value: options.scale },
      uDriftSpeed: { value: options.driftSpeed },
      uRailUvLeft: { value: options.railUvLeft },
      uRailUvRight: { value: options.railUvRight },
      uPulseFreq: { value: 5.0 },
      uPulseSpeed: { value: 0.62 },
      uLeftColor: { value: _coolCyanNeon.clone() },
      uRightColor: { value: _warmAmberNeon.clone() },
      uSummitCyan: { value: _summitCyanNeon.clone() },
      uSummitViolet: { value: _summitVioletNeon.clone() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vViewDist;

      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewDist = length(mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      uniform float uScale;
      uniform float uDriftSpeed;
      uniform float uRailUvLeft;
      uniform float uRailUvRight;
      uniform float uPulseFreq;
      uniform float uPulseSpeed;
      uniform vec3 uLeftColor;
      uniform vec3 uRightColor;
      uniform vec3 uSummitCyan;
      uniform vec3 uSummitViolet;

      varying vec2 vUv;
      varying float vViewDist;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise2D(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float val = 0.0;
        float amp = 0.52;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          val += amp * noise2D(p);
          p = rot * p * 2.04 + vec2(1.7, 3.1);
          amp *= 0.5;
        }
        return val;
      }

      ${PULSE_GLSL_HELPER}

      void main() {
        vec2 p = vec2(vUv.x * 3.6, vUv.y * 26.0) * uScale;
        vec2 warp = vec2(
          fbm(p + vec2(0.0, -uTime * uDriftSpeed)),
          fbm(p + vec2(4.2, 1.9 - uTime * uDriftSpeed * 0.78))
        );
        float cloud = fbm(p + warp * 1.15 + vec2(uTime * 0.035, -uTime * uDriftSpeed * 1.12));

        // Organic wispy edge fade so no hard geometric strip border is ever visible
        float centerDist = abs(vUv.x - 0.5) * 2.0;
        float lateralFade = 1.0 - smoothstep(0.22, 0.98, centerDist + (0.48 - cloud) * 0.38);
        float endFade = smoothstep(0.0, 0.045, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
        float density = smoothstep(0.24, 0.82, cloud) * lateralFade * endFade;

        // Dual-tone tunnel ambience softly tinting the left/right mist flanks
        float summitMix = smoothstep(0.66, 0.90, vUv.y);
        vec3 leftTint = mix(uLeftColor, uSummitCyan, summitMix);
        vec3 rightTint = mix(uRightColor, uSummitViolet, summitMix);

        vec3 deepMist = vec3(0.11, 0.16, 0.28);
        vec3 softHalo = vec3(0.56, 0.67, 0.84);
        vec3 baseColor = mix(deepMist, softHalo, smoothstep(0.32, 0.86, cloud));

        // Synchronized light spill on the clouds as pulses streak through the twin neon side lines
        float leftRailNear = exp(-pow((vUv.x - uRailUvLeft) * 6.5, 2.0));
        float rightRailNear = exp(-pow((vUv.x - uRailUvRight) * 6.5, 2.0));
        float leftPulse = pulseWave(vUv.y, uTime, uPulseFreq, uPulseSpeed, 0.0);
        float rightPulse = pulseWave(vUv.y, uTime, uPulseFreq, uPulseSpeed, 0.26);

        vec3 railSpill =
          leftTint * leftRailNear * (0.22 + leftPulse * 0.72) +
          rightTint * rightRailNear * (0.22 + rightPulse * 0.72);

        vec3 color = baseColor + railSpill * (0.45 + 0.55 * cloud);
        float fogFade = exp(-vViewDist * vViewDist * 0.00024);
        float alpha = clamp((density + (leftRailNear * leftPulse + rightRailNear * rightPulse) * 0.22 * endFade) * uOpacity, 0.0, 0.85) * fogFade;

        if (alpha < 0.004) discard;
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: options.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

/**
 * Procedural GLSL shader for the twin curving neon side lines with continuous
 * comet-like traveling energy pulses streaming forward along the tunnel.
 */
function createNeonPulseShaderMaterial(options: {
  baseColor: THREE.Color;
  coreColor: THREE.Color;
  summitColor: THREE.Color;
  summitCore: THREE.Color;
  phase: number;
  baseOpacity: number;
  pulseOpacity: number;
  isHalo: boolean;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPulseFreq: { value: 5.0 },
      uPulseSpeed: { value: 0.62 },
      uPhase: { value: options.phase },
      uBaseColor: { value: options.baseColor.clone() },
      uCoreColor: { value: options.coreColor.clone() },
      uSummitColor: { value: options.summitColor.clone() },
      uSummitCore: { value: options.summitCore.clone() },
      uBaseOpacity: { value: options.baseOpacity },
      uPulseOpacity: { value: options.pulseOpacity },
      uIsHalo: { value: options.isHalo ? 1.0 : 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vViewDist;

      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewDist = length(mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uPulseFreq;
      uniform float uPulseSpeed;
      uniform float uPhase;
      uniform vec3 uBaseColor;
      uniform vec3 uCoreColor;
      uniform vec3 uSummitColor;
      uniform vec3 uSummitCore;
      uniform float uBaseOpacity;
      uniform float uPulseOpacity;
      uniform float uIsHalo;

      varying vec2 vUv;
      varying float vViewDist;

      ${PULSE_GLSL_HELPER}

      void main() {
        float u = vUv.x;
        float endFade = smoothstep(0.0, 0.03, u) * smoothstep(1.0, 0.88, u);
        float summitMix = smoothstep(0.66, 0.90, u);

        vec3 neonHue = mix(uBaseColor, uSummitColor, summitMix);
        vec3 hotCore = mix(uCoreColor, uSummitCore, summitMix);

        float pulse = pulseWave(u, uTime, uPulseFreq, uPulseSpeed, uPhase);
        float energy = uBaseOpacity + pulse * uPulseOpacity;

        // Core tube turns hot luminous white-tinted at the pulse crest; halo stays rich neon
        vec3 color = mix(neonHue, hotCore, clamp(pulse * (1.0 - uIsHalo * 0.58), 0.0, 1.0));
        float fogFade = exp(-vViewDist * vViewDist * 0.00019);
        float alpha = clamp(energy * endFade * fogFade, 0.0, 1.0);

        if (alpha < 0.004) discard;
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * Smooth, quiet circular brushed-casing texture for the cylindrical outer tunnel shell
 * (zero square/diagonal facets — pure smooth cylindrical paneling).
 */
function createCircularShellTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#080e1d';
    ctx.fillRect(0, 0, size, size);

    // Subtle smooth circumferential ring bands matching cylindrical ribs
    for (let y = 0; y < size; y += 64) {
      ctx.fillStyle = 'rgba(4, 7, 15, 0.72)';
      ctx.fillRect(0, y, size, 4);
      ctx.fillStyle = 'rgba(148, 178, 218, 0.06)';
      ctx.fillRect(0, y + 4, size, 2);
    }

    // Soft longitudinal brushed grain along tunnel depth
    for (let x = 0; x < size; x += 32) {
      ctx.fillStyle = 'rgba(148, 178, 218, 0.035)';
      ctx.fillRect(x, 0, 1, size);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 18);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

/**
 * Sweeps a 2D cross-section profile [(xOffset, yOffset), ...] along the ascending 3D curve
 * from tStart to tEnd with outward/upward-facing winding (a, d, b) & (d, c, b).
 */
function buildSweptProfileGeometry(
  curve: THREE.CatmullRomCurve3,
  tStart: number,
  tEnd: number,
  lengthSegments: number,
  profile: readonly (readonly [number, number])[],
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();
  const nUp = new THREE.Vector3();

  const cols = profile.length;
  const maxCol = Math.max(1, cols - 1);

  for (let i = 0; i <= lengthSegments; i++) {
    const v = i / lengthSegments;
    const t = THREE.MathUtils.lerp(tStart, tEnd, v);
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tan).normalize();
    right.crossVectors(tan, _up).normalize();
    nUp.crossVectors(right, tan).normalize();

    for (let j = 0; j < cols; j++) {
      const [px, py] = profile[j];
      positions.push(
        pt.x + right.x * px + nUp.x * py,
        pt.y + right.y * px + nUp.y * py,
        pt.z + right.z * px + nUp.z * py,
      );
      uvs.push(j / maxCol, v);
    }
  }

  for (let i = 0; i < lengthSegments; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j;
      const d = i * cols + (j + 1);
      const b = (i + 1) * cols + j;
      const c = (i + 1) * cols + (j + 1);
      indices.push(a, d, b);
      indices.push(d, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a pure circular cylindrical outer tunnel shell (32 radial segments) wrapping
 * the corridor from tStart to tEnd and flaring gently into the Summit Constellation.
 */
function buildCircularTunnelShellGeometry(
  curve: THREE.CatmullRomCurve3,
  tStart: number,
  tEnd: number,
  lengthSegments: number,
  radialSegments: number,
  radius: number,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();
  const nUp = new THREE.Vector3();

  for (let i = 0; i <= lengthSegments; i++) {
    const v = i / lengthSegments;
    const t = THREE.MathUtils.lerp(tStart, tEnd, v);
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tan).normalize();
    right.crossVectors(tan, _up).normalize();
    nUp.crossVectors(right, tan).normalize();

    const exitFlare = 1 + smoothstep(0.76, 1.0, v) * 0.24;
    const r = radius * exitFlare;

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const angle = u * Math.PI * 2;
      const cx = Math.cos(angle) * r;
      const cy = Math.sin(angle) * r + 1.55;

      positions.push(
        pt.x + right.x * cx + nUp.x * cy,
        pt.y + right.y * cx + nUp.y * cy,
        pt.z + right.z * cx + nUp.z * cy,
      );
      uvs.push(u, v);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < lengthSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      // Inward-facing winding for interior cylindrical tunnel wall
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

interface DualToneTunnelBayRuntime {
  readonly pivot: THREE.Group;
  readonly leftCoreMat: THREE.MeshBasicMaterial;
  readonly leftGlowMat: THREE.MeshBasicMaterial;
  readonly rightCoreMat: THREE.MeshBasicMaterial;
  readonly rightGlowMat: THREE.MeshBasicMaterial;
  readonly ringGroup: THREE.Group;
  readonly baseRoll: number;
  readonly t: number;
}

/**
 * Constructs the Pure Circular Architectural Tunnel & Ethereal Cloud-Mist Floor
 * flanked by Twin Pulsing Neon Energy Lines:
 * - Smooth cylindrical outer tunnel shell (zero square/diamond/angular frames)
 * - 18 circular metallic structural ribs with proximity-attenuated dual-tone split
 *   luminous arcs (cool ice-cyan left arc + warm amber-gold right arc)
 * - Two-layer volumetric cloud/mist halo floor softly drifting along the ascending curve
 * - Twin curving neon side lines with continuous comet-like pulses streaming forward
 *   and gently illuminating the adjacent cloud mist
 */
export function createJourneyPath(
  materials: GrowthMaterialLibrary,
  maxAnisotropy = 4,
): JourneyPathHandle {
  const group = new THREE.Group();
  group.name = 'journey-circular-tunnel';

  const geometries: THREE.BufferGeometry[] = [];
  const ownMaterials: THREE.Material[] = [];
  const ownTextures: THREE.Texture[] = [];

  const pathVectors = JOURNEY_PATH_POINTS.map((p) => new THREE.Vector3(p.x, p.y, p.z));
  const curve = new THREE.CatmullRomCurve3(pathVectors, false, 'catmullrom', 0.5);

  // 1. Procedural outer shell texture
  const circularShellMap = createCircularShellTexture(maxAnisotropy);
  ownTextures.push(circularShellMap);

  // 2. Smooth Pure Circular Cylindrical Outer Tunnel Enclosure (32 radial segments)
  const tunnelShellGeo = buildCircularTunnelShellGeometry(curve, 0.015, 0.84, 72, 32, 5.72);
  geometries.push(tunnelShellGeo);

  const tunnelShellMat = new THREE.MeshStandardMaterial({
    map: circularShellMap,
    color: 0x131d33,
    metalness: 0.72,
    roughness: 0.44,
    envMapIntensity: 0.82,
    side: THREE.FrontSide,
  });
  ownMaterials.push(tunnelShellMat);
  group.add(new THREE.Mesh(tunnelShellGeo, tunnelShellMat));

  // 3. Ethereal Two-Layer Cloud / Mist Halo Floor (zero hard geometric edges)
  const pathEndT = 0.93;
  const neonRailOffset = 1.32;

  const lowerCloudHalfW = 2.8;
  const lowerCloudProfile: readonly (readonly [number, number])[] = [
    [-lowerCloudHalfW, -0.32],
    [-1.45, -0.05],
    [0.0, 0.0],
    [1.45, -0.05],
    [lowerCloudHalfW, -0.32],
  ];
  const lowerCloudGeo = buildSweptProfileGeometry(curve, 0.0, pathEndT, 190, lowerCloudProfile);

  const upperCloudHalfW = 2.2;
  const upperCloudProfile: readonly (readonly [number, number])[] = [
    [-upperCloudHalfW, -0.06],
    [-1.12, 0.11],
    [0.0, 0.16],
    [1.12, 0.11],
    [upperCloudHalfW, -0.06],
  ];
  const upperCloudGeo = buildSweptProfileGeometry(curve, 0.0, pathEndT, 190, upperCloudProfile);
  geometries.push(lowerCloudGeo, upperCloudGeo);

  const lowerCloudMat = createCloudFloorShaderMaterial({
    opacity: 0.48,
    scale: 1.0,
    driftSpeed: 0.14,
    railUvLeft: (-neonRailOffset + lowerCloudHalfW) / (lowerCloudHalfW * 2),
    railUvRight: (neonRailOffset + lowerCloudHalfW) / (lowerCloudHalfW * 2),
    additive: false,
  });
  const upperCloudMat = createCloudFloorShaderMaterial({
    opacity: 0.28,
    scale: 1.42,
    driftSpeed: 0.24,
    railUvLeft: (-neonRailOffset + upperCloudHalfW) / (upperCloudHalfW * 2),
    railUvRight: (neonRailOffset + upperCloudHalfW) / (upperCloudHalfW * 2),
    additive: true,
  });
  ownMaterials.push(lowerCloudMat, upperCloudMat);

  const lowerCloudMesh = new THREE.Mesh(lowerCloudGeo, lowerCloudMat);
  lowerCloudMesh.renderOrder = 1;
  const upperCloudMesh = new THREE.Mesh(upperCloudGeo, upperCloudMat);
  upperCloudMesh.renderOrder = 2;
  group.add(lowerCloudMesh, upperCloudMesh);

  // 4. Twin Curving Neon Side Lines with Traveling Energy Pulses
  const leftLinePts: THREE.Vector3[] = [];
  const rightLinePts: THREE.Vector3[] = [];
  const lineSamples = 110;
  for (let i = 0; i <= lineSamples; i++) {
    const t = (i / lineSamples) * pathEndT;
    curve.getPointAt(t, _pos);
    curve.getTangentAt(t, _tangent).normalize();
    _right.crossVectors(_tangent, _up).normalize();

    const lPt = _pos.clone().addScaledVector(_right, -neonRailOffset);
    lPt.y += 0.07;
    leftLinePts.push(lPt);

    const rPt = _pos.clone().addScaledVector(_right, neonRailOffset);
    rPt.y += 0.07;
    rightLinePts.push(rPt);
  }

  const leftNeonCurve = new THREE.CatmullRomCurve3(leftLinePts);
  const rightNeonCurve = new THREE.CatmullRomCurve3(rightLinePts);

  const leftCoreTubeGeo = new THREE.TubeGeometry(leftNeonCurve, 200, 0.025, 8, false);
  const leftHaloTubeGeo = new THREE.TubeGeometry(leftNeonCurve, 180, 0.095, 8, false);
  const rightCoreTubeGeo = new THREE.TubeGeometry(rightNeonCurve, 200, 0.025, 8, false);
  const rightHaloTubeGeo = new THREE.TubeGeometry(rightNeonCurve, 180, 0.095, 8, false);
  geometries.push(leftCoreTubeGeo, leftHaloTubeGeo, rightCoreTubeGeo, rightHaloTubeGeo);

  const leftNeonCoreMat = createNeonPulseShaderMaterial({
    baseColor: _coolCyanNeon,
    coreColor: _coolCyanCore,
    summitColor: _summitCyanNeon,
    summitCore: _summitCyanCore,
    phase: 0.0,
    baseOpacity: 0.36,
    pulseOpacity: 0.92,
    isHalo: false,
  });
  const leftNeonHaloMat = createNeonPulseShaderMaterial({
    baseColor: _coolCyanNeon,
    coreColor: _coolCyanCore,
    summitColor: _summitCyanNeon,
    summitCore: _summitCyanCore,
    phase: 0.0,
    baseOpacity: 0.14,
    pulseOpacity: 0.42,
    isHalo: true,
  });
  const rightNeonCoreMat = createNeonPulseShaderMaterial({
    baseColor: _warmAmberNeon,
    coreColor: _warmAmberCore,
    summitColor: _summitVioletNeon,
    summitCore: _summitVioletCore,
    phase: 0.26,
    baseOpacity: 0.36,
    pulseOpacity: 0.92,
    isHalo: false,
  });
  const rightNeonHaloMat = createNeonPulseShaderMaterial({
    baseColor: _warmAmberNeon,
    coreColor: _warmAmberCore,
    summitColor: _summitVioletNeon,
    summitCore: _summitVioletCore,
    phase: 0.26,
    baseOpacity: 0.14,
    pulseOpacity: 0.42,
    isHalo: true,
  });
  ownMaterials.push(leftNeonCoreMat, leftNeonHaloMat, rightNeonCoreMat, rightNeonHaloMat);

  const leftNeonHaloMesh = new THREE.Mesh(leftHaloTubeGeo, leftNeonHaloMat);
  const leftNeonCoreMesh = new THREE.Mesh(leftCoreTubeGeo, leftNeonCoreMat);
  const rightNeonHaloMesh = new THREE.Mesh(rightHaloTubeGeo, rightNeonHaloMat);
  const rightNeonCoreMesh = new THREE.Mesh(rightCoreTubeGeo, rightNeonCoreMat);
  leftNeonHaloMesh.renderOrder = 3;
  rightNeonHaloMesh.renderOrder = 3;
  leftNeonCoreMesh.renderOrder = 4;
  rightNeonCoreMesh.renderOrder = 4;

  group.add(leftNeonHaloMesh, leftNeonCoreMesh, rightNeonHaloMesh, rightNeonCoreMesh);

  const animatedFloorMaterials = [
    lowerCloudMat,
    upperCloudMat,
    leftNeonCoreMat,
    leftNeonHaloMat,
    rightNeonCoreMat,
    rightNeonHaloMat,
  ] as const;

  // 6. 18 Pure Circular Structural Rings + Split Dual-Tone Luminous Arcs
  //    Zero square/diamond ribs or rectangular boxes — 100% seamless circular geometry
  const tunnelBays: DualToneTunnelBayRuntime[] = [];
  const bayCount = 18;
  const ringRadius = 4.95;

  const leftArcSpan = Math.PI * 0.85;
  const rightArcSpan = Math.PI * 0.87;

  const leftCoreGeo = new THREE.TorusGeometry(ringRadius, 0.032, 10, 64, leftArcSpan);
  const leftGlowGeo = new THREE.TorusGeometry(ringRadius, 0.115, 10, 56, leftArcSpan);
  const rightCoreGeo = new THREE.TorusGeometry(ringRadius, 0.032, 10, 64, rightArcSpan);
  const rightGlowGeo = new THREE.TorusGeometry(ringRadius, 0.115, 10, 56, rightArcSpan);

  // Concentric pure circular outer structural casing rings (smooth 64-segment circles)
  const housingRingGeo = new THREE.TorusGeometry(ringRadius + 0.16, 0.11, 10, 64);
  const outerCircularRibGeo = new THREE.TorusGeometry(ringRadius + 0.46, 0.16, 10, 64);

  geometries.push(
    leftCoreGeo,
    leftGlowGeo,
    rightCoreGeo,
    rightGlowGeo,
    housingRingGeo,
    outerCircularRibGeo,
  );

  const outerCircularRibInstanced = new THREE.InstancedMesh(
    outerCircularRibGeo,
    materials.obsidianMatte,
    bayCount,
  );
  const housingRingInstanced = new THREE.InstancedMesh(
    housingRingGeo,
    materials.titaniumDark,
    bayCount,
  );

  for (let i = 0; i < bayCount; i++) {
    const t = 0.035 + (i / (bayCount - 1)) * 0.785;
    curve.getPointAt(t, _pos);
    curve.getTangentAt(t, _tangent).normalize();

    const pivot = new THREE.Group();
    pivot.position.set(_pos.x, _pos.y + 1.55, _pos.z);

    _nextPos.copy(_pos).add(_tangent);
    _lookMat.lookAt(_pos, _nextPos, _up);
    pivot.quaternion.setFromRotationMatrix(_lookMat);

    const radiusScale = 0.96 + Math.sin(t * Math.PI) * 0.08;
    pivot.scale.set(radiusScale, radiusScale, 1);

    _scale.set(radiusScale, radiusScale, 1);
    _matrix.compose(pivot.position, pivot.quaternion, _scale);
    outerCircularRibInstanced.setMatrixAt(i, _matrix);
    housingRingInstanced.setMatrixAt(i, _matrix);

    const baseRoll = Math.PI * 0.06 + Math.sin(i * 0.35) * 0.1;

    const leftCoreMat = new THREE.MeshBasicMaterial({
      color: _coolCyanCore.clone(),
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const leftGlowMat = new THREE.MeshBasicMaterial({
      color: _coolCyanNeon.clone(),
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const rightCoreMat = new THREE.MeshBasicMaterial({
      color: _warmAmberCore.clone(),
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const rightGlowMat = new THREE.MeshBasicMaterial({
      color: _warmAmberNeon.clone(),
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    ownMaterials.push(leftCoreMat, leftGlowMat, rightCoreMat, rightGlowMat);

    const ringGroup = new THREE.Group();
    ringGroup.rotation.z = baseRoll;

    const leftArcStart = Math.PI * 0.56;
    const leftGlowMesh = new THREE.Mesh(leftGlowGeo, leftGlowMat);
    leftGlowMesh.rotation.z = leftArcStart;
    const leftCoreMesh = new THREE.Mesh(leftCoreGeo, leftCoreMat);
    leftCoreMesh.rotation.z = leftArcStart;

    const rightArcStart = -Math.PI * 0.44;
    const rightGlowMesh = new THREE.Mesh(rightGlowGeo, rightGlowMat);
    rightGlowMesh.rotation.z = rightArcStart;
    const rightCoreMesh = new THREE.Mesh(rightCoreGeo, rightCoreMat);
    rightCoreMesh.rotation.z = rightArcStart;

    ringGroup.add(leftGlowMesh, leftCoreMesh, rightGlowMesh, rightCoreMesh);
    pivot.add(ringGroup);
    group.add(pivot);

    tunnelBays.push({
      pivot,
      leftCoreMat,
      leftGlowMat,
      rightCoreMat,
      rightGlowMat,
      ringGroup,
      baseRoll,
      t,
    });
  }

  outerCircularRibInstanced.instanceMatrix.needsUpdate = true;
  outerCircularRibInstanced.computeBoundingSphere();
  housingRingInstanced.instanceMatrix.needsUpdate = true;
  housingRingInstanced.computeBoundingSphere();

  group.add(outerCircularRibInstanced, housingRingInstanced);

  // 7. Pure Circular Dual-Tone Entrance Portal Frame (smooth 64-segment circular ring)
  const heroGroup = new THREE.Group();
  heroGroup.name = 'hero-circular-portal';
  heroGroup.position.set(0, 0.65, 16.5);

  const heroFrameGeo = new THREE.TorusGeometry(3.92, 0.14, 12, 64);
  const heroLeftCoreGeo = new THREE.TorusGeometry(3.65, 0.028, 12, 64, Math.PI * 0.86);
  const heroLeftGlowGeo = new THREE.TorusGeometry(3.65, 0.1, 10, 56, Math.PI * 0.86);
  const heroRightCoreGeo = new THREE.TorusGeometry(3.65, 0.028, 12, 64, Math.PI * 0.88);
  const heroRightGlowGeo = new THREE.TorusGeometry(3.65, 0.1, 10, 56, Math.PI * 0.88);
  geometries.push(
    heroFrameGeo,
    heroLeftCoreGeo,
    heroLeftGlowGeo,
    heroRightCoreGeo,
    heroRightGlowGeo,
  );

  const heroLeftCoreMat = new THREE.MeshBasicMaterial({
    color: _coolCyanCore,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const heroLeftGlowMat = new THREE.MeshBasicMaterial({
    color: _coolCyanNeon,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const heroRightCoreMat = new THREE.MeshBasicMaterial({
    color: _warmAmberCore,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const heroRightGlowMat = new THREE.MeshBasicMaterial({
    color: _warmAmberNeon,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ownMaterials.push(heroLeftCoreMat, heroLeftGlowMat, heroRightCoreMat, heroRightGlowMat);

  const heroFrameMesh = new THREE.Mesh(heroFrameGeo, materials.titaniumDark);

  const heroRingPivot = new THREE.Group();
  const heroLeftGlow = new THREE.Mesh(heroLeftGlowGeo, heroLeftGlowMat);
  heroLeftGlow.rotation.z = Math.PI * 0.56;
  const heroLeftCore = new THREE.Mesh(heroLeftCoreGeo, heroLeftCoreMat);
  heroLeftCore.rotation.z = Math.PI * 0.56;

  const heroRightGlow = new THREE.Mesh(heroRightGlowGeo, heroRightGlowMat);
  heroRightGlow.rotation.z = -Math.PI * 0.44;
  const heroRightCore = new THREE.Mesh(heroRightCoreGeo, heroRightCoreMat);
  heroRightCore.rotation.z = -Math.PI * 0.44;

  heroRingPivot.add(heroLeftGlow, heroLeftCore, heroRightGlow, heroRightCore);
  heroGroup.add(heroFrameMesh, heroRingPivot);
  group.add(heroGroup);

  // 8. Summit Constellation Halo at ECOSYSTEM_CENTER
  const summitGroup = new THREE.Group();
  summitGroup.name = 'ecosystem-summit-constellation';
  summitGroup.position.set(ECOSYSTEM_CENTER.x, ECOSYSTEM_CENTER.y - 2.35, ECOSYSTEM_CENTER.z);

  const daisCoreGeo = new THREE.TorusGeometry(5.55, 0.02, 12, 96);
  const daisGlowGeo = new THREE.TorusGeometry(5.55, 0.075, 12, 72);
  const daisMidGeo = new THREE.TorusGeometry(4.2, 0.015, 12, 84);
  const backdropCoreGeo = new THREE.TorusGeometry(6.15, 0.018, 12, 96);
  const backdropGlowGeo = new THREE.TorusGeometry(6.15, 0.07, 12, 72);
  geometries.push(daisCoreGeo, daisGlowGeo, daisMidGeo, backdropCoreGeo, backdropGlowGeo);

  const summitCoreMat = new THREE.MeshBasicMaterial({
    color: 0xcffafe,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const summitGlowMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.cyanHex,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const summitVioletMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.violetHex,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ownMaterials.push(summitCoreMat, summitGlowMat, summitVioletMat);

  const daisGlow = new THREE.Mesh(daisGlowGeo, summitGlowMat);
  daisGlow.rotation.x = Math.PI / 2;
  const daisCore = new THREE.Mesh(daisCoreGeo, summitCoreMat);
  daisCore.rotation.x = Math.PI / 2;
  const daisMid = new THREE.Mesh(daisMidGeo, summitVioletMat);
  daisMid.rotation.x = Math.PI / 2;

  const verticalGlow = new THREE.Mesh(backdropGlowGeo, summitGlowMat);
  verticalGlow.position.set(0, 2.35, -2.6);
  const verticalCore = new THREE.Mesh(backdropCoreGeo, summitCoreMat);
  verticalCore.position.set(0, 2.35, -2.6);

  summitGroup.add(daisGlow, daisCore, daisMid, verticalGlow, verticalCore);
  group.add(summitGroup);

  return {
    group,
    curve,
    update(progress, elapsed, reducedMotion) {
      const summitBlend = smoothstep(0.68, 0.94, progress);

      // Stream cloud drift & synchronized neon side-line pulses smoothly forward
      const shaderTime = reducedMotion ? 0.45 : elapsed;
      for (let i = 0; i < animatedFloorMaterials.length; i++) {
        animatedFloorMaterials[i].uniforms.uTime.value = shaderTime;
      }

      summitCoreMat.opacity = 0.18 + summitBlend * 0.62;
      summitGlowMat.opacity = 0.1 + summitBlend * 0.26;
      summitVioletMat.opacity = 0.14 + summitBlend * 0.3;

      // Calm distance-attenuated circular tunnel rings: crisp near active station, soft in depth
      for (let i = 0; i < tunnelBays.length; i++) {
        const bay = tunnelBays[i];
        const distT = bay.t - (progress + 0.045);
        const proximity = Math.exp(-(distT * distT) * 42);
        const farFade = Math.exp(-(distT * distT) * 7.5);

        const baySummitShift = smoothstep(0.66, 0.83, bay.t);

        _leftGlowScratch.copy(_coolCyanNeon).lerp(_summitCyanNeon, baySummitShift);
        _leftCoreScratch.copy(_coolCyanCore).lerp(_summitCyanCore, baySummitShift);
        _rightGlowScratch.copy(_warmAmberNeon).lerp(_summitVioletNeon, baySummitShift);
        _rightCoreScratch.copy(_warmAmberCore).lerp(_summitVioletCore, baySummitShift);

        bay.leftGlowMat.color.copy(_leftGlowScratch);
        bay.leftCoreMat.color.copy(_leftCoreScratch);
        bay.rightGlowMat.color.copy(_rightGlowScratch);
        bay.rightCoreMat.color.copy(_rightCoreScratch);

        const baseCoreOpacity = 0.16 * farFade + proximity * 0.76;
        const baseGlowOpacity = 0.04 * farFade + proximity * 0.26;
        bay.leftCoreMat.opacity = baseCoreOpacity;
        bay.leftGlowMat.opacity = baseGlowOpacity;
        bay.rightCoreMat.opacity = baseCoreOpacity;
        bay.rightGlowMat.opacity = baseGlowOpacity;

        if (!reducedMotion) {
          bay.ringGroup.rotation.z =
            bay.baseRoll + Math.sin(elapsed * 0.18 + i * 0.45) * 0.045;
        }
      }

      if (!reducedMotion) {
        heroRingPivot.rotation.z = Math.sin(elapsed * 0.18) * 0.05;
        verticalCore.rotation.z = elapsed * 0.03;
      }
    },
    dispose() {
      for (let i = 0; i < geometries.length; i++) {
        geometries[i].dispose();
      }
      for (let i = 0; i < ownMaterials.length; i++) {
        ownMaterials[i].dispose();
      }
      for (let i = 0; i < ownTextures.length; i++) {
        ownTextures[i].dispose();
      }
    },
  };
}
