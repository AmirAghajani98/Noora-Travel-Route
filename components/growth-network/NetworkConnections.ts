import * as THREE from 'three';
import type { GrowthNodeId } from './config/growth-nodes';
import {
  getEdgeVisualState,
  NETWORK_EDGES,
  type NetworkEdgeConfig,
} from './config/network-edges';
import { GROWTH_COLORS, smoothstep } from './config/scene-settings';

const CURVE_SEGMENTS = 32;
const RADIAL_SIDES = 4;

// Pre-allocated zero-GC scratch vectors
const _start = new THREE.Vector3();
const _end = new THREE.Vector3();
const _ctrl = new THREE.Vector3();
const _point = new THREE.Vector3();
const _nextPoint = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _binormal = new THREE.Vector3();
const _refUp = new THREE.Vector3(0, 1, 0);
const _refRight = new THREE.Vector3(1, 0, 0);
const _pulseMatrix = new THREE.Matrix4();
const _pulseScale = new THREE.Vector3();
const _pulseQuat = new THREE.Quaternion();

const _darkLineColor = new THREE.Color(0x64748b);
const _lightLineColor = new THREE.Color(0x74849b);
const _darkPulseColor = new THREE.Color(GROWTH_COLORS.secondaryCyanBrightHex);
const _lightPulseColor = new THREE.Color(GROWTH_COLORS.primaryBlueHex);
const _targetCyanColor = new THREE.Color(GROWTH_COLORS.secondaryCyanBrightHex);
const _lightCyanColor = new THREE.Color(GROWTH_COLORS.secondaryCyanHex);

interface EdgeRuntime {
  readonly config: NetworkEdgeConfig;
  readonly tubeGeo: THREE.BufferGeometry;
  readonly tubeMat: THREE.MeshBasicMaterial;
  readonly tubeMesh: THREE.Mesh;
  readonly lineGeo: THREE.BufferGeometry;
  readonly lineMat: THREE.LineBasicMaterial;
  readonly line: THREE.Line;
  readonly radius: number;
  readonly baseColorHex: number;
  readonly lightColorHex: number;
  readonly totalTubeIndices: number;
}

export interface NetworkConnectionsHandle {
  readonly group: THREE.Group;
  update(
    nodePositions: ReadonlyMap<GrowthNodeId, THREE.Vector3>,
    progress: number,
    activeNodeId: GrowthNodeId | null,
    elapsed: number,
    reducedMotion: boolean,
    spreadScaleX: number,
    spreadScaleY: number,
    spreadScaleZ: number,
    lightBlend?: number,
  ): void;
  dispose(): void;
}

function accentToHex(accent: NetworkEdgeConfig['accent']): number {
  switch (accent) {
    case 'cyan':
      return GROWTH_COLORS.secondaryCyanBrightHex;
    case 'spark':
      return GROWTH_COLORS.sparkOrangeHex;
    case 'violet':
      return GROWTH_COLORS.aiVioletHex;
    default:
      return GROWTH_COLORS.primaryBlueBrightHex;
  }
}

function accentToLightHex(accent: NetworkEdgeConfig['accent']): number {
  switch (accent) {
    case 'cyan':
      return GROWTH_COLORS.secondaryCyanHex;
    case 'spark':
      return GROWTH_COLORS.sparkOrangeLightHex;
    case 'violet':
      return GROWTH_COLORS.aiVioletLightHex;
    default:
      return GROWTH_COLORS.primaryBlueHex;
  }
}

function buildPersistentTubeGeometry(segments: number, radialSides: number): {
  geo: THREE.BufferGeometry;
  indexCount: number;
} {
  const ringCount = segments + 1;
  const vertexCount = ringCount * radialSides;
  const positions = new Float32Array(vertexCount * 3);
  const indices = new Uint16Array(segments * radialSides * 6);

  let ptr = 0;
  for (let i = 0; i < segments; i++) {
    const r0 = i * radialSides;
    const r1 = (i + 1) * radialSides;
    for (let s = 0; s < radialSides; s++) {
      const sNext = (s + 1) % radialSides;
      const a = r0 + s;
      const b = r0 + sNext;
      const c = r1 + sNext;
      const d = r1 + s;
      indices[ptr++] = a;
      indices[ptr++] = b;
      indices[ptr++] = c;
      indices[ptr++] = a;
      indices[ptr++] = c;
      indices[ptr++] = d;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  return { geo, indexCount: indices.length };
}

function evalQuadraticBezier(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  t: number,
  out: THREE.Vector3,
): void {
  const inv = 1 - t;
  const a = inv * inv;
  const b = 2 * inv * t;
  const c = t * t;
  out.set(
    a * p0.x + b * p1.x + c * p2.x,
    a * p0.y + b * p1.y + c * p2.y,
    a * p0.z + b * p1.z + c * p2.z,
  );
}

const _edgeScratch = new THREE.Color();
const _edgeLightScratch = new THREE.Color();

export function createNetworkConnections(): NetworkConnectionsHandle {
  const group = new THREE.Group();
  group.name = 'network-connections';

  const edges: EdgeRuntime[] = [];
  let isLightBlendingActive = false;
  let wasFullyHidden = false;
  let lastThemeBlend = -1;
  let lastStaticSignature = '';

  for (let i = 0; i < NETWORK_EDGES.length; i++) {
    const config = NETWORK_EDGES[i];
    const baseColorHex = accentToHex(config.accent);
    const lightColorHex = accentToLightHex(config.accent);

    const radius =
      config.tier === 'primary'
        ? 0.0135
        : config.tier === 'secondary'
          ? 0.0095
          : 0.008;

    const { geo: tubeGeo, indexCount } = buildPersistentTubeGeometry(
      CURVE_SEGMENTS,
      RADIAL_SIDES,
    );

    const tubeMat = new THREE.MeshBasicMaterial({
      color: baseColorHex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    tubeMesh.frustumCulled = false;
    tubeMesh.visible = false;
    group.add(tubeMesh);

    const linePositions = new Float32Array((CURVE_SEGMENTS + 1) * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));

    const lineMat = new THREE.LineBasicMaterial({
      color: _darkLineColor.clone(),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const line = new THREE.Line(lineGeo, lineMat);
    line.frustumCulled = false;
    line.visible = false;
    group.add(line);

    edges.push({
      config,
      tubeGeo,
      tubeMat,
      tubeMesh,
      lineGeo,
      lineMat,
      line,
      radius,
      baseColorHex,
      lightColorHex,
      totalTubeIndices: indexCount,
    });
  }

  const pulseGeo = new THREE.SphereGeometry(0.032, 10, 10);
  const pulseMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.cyanHex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pulseInstanced = new THREE.InstancedMesh(pulseGeo, pulseMat, NETWORK_EDGES.length);
  pulseInstanced.frustumCulled = false;
  pulseInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(pulseInstanced);

  const cosTable = new Float32Array(RADIAL_SIDES);
  const sinTable = new Float32Array(RADIAL_SIDES);
  for (let s = 0; s < RADIAL_SIDES; s++) {
    const a = (s / RADIAL_SIDES) * Math.PI * 2;
    cosTable[s] = Math.cos(a);
    sinTable[s] = Math.sin(a);
  }

  return {
    group,
    update(
      nodePositions,
      progress,
      activeNodeId,
      elapsed,
      reducedMotion,
      spreadScaleX,
      spreadScaleY,
      spreadScaleZ,
      lightBlend = 0,
    ) {
      const ecosystemBlend = smoothstep(0.9, 1.0, progress);
      const themeDirty = Math.abs(lightBlend - lastThemeBlend) > 0.0004;

      const wantLightBlending = lightBlend > 0.5;
      if (wantLightBlending !== isLightBlendingActive) {
        isLightBlendingActive = wantLightBlending;
        const nextBlending = wantLightBlending ? THREE.NormalBlending : THREE.AdditiveBlending;
        for (let i = 0; i < edges.length; i++) {
          edges[i].tubeMat.blending = nextBlending;
          edges[i].tubeMat.needsUpdate = true;
        }
        pulseMat.blending = nextBlending;
        pulseMat.needsUpdate = true;
      }

      if (themeDirty) {
        lastThemeBlend = lightBlend;
        pulseMat.color.copy(_darkPulseColor).lerp(_lightPulseColor, lightBlend);
      }

      // Fast-path: skip rebuilding or uploading any GPU buffers while all edges are hidden
      if (progress <= 0.005) {
        if (!wasFullyHidden) {
          wasFullyHidden = true;
          pulseInstanced.visible = false;
          for (let i = 0; i < edges.length; i++) {
            edges[i].tubeMesh.visible = false;
            edges[i].line.visible = false;
            _pulseScale.set(0, 0, 0);
            _pulseMatrix.compose(_start.set(0, 0, -999), _pulseQuat, _pulseScale);
            pulseInstanced.setMatrixAt(i, _pulseMatrix);
          }
          pulseInstanced.instanceMatrix.needsUpdate = true;
          lastStaticSignature = '';
        }
        return;
      }
      wasFullyHidden = false;
      pulseInstanced.visible = true;

      const staticSig = reducedMotion
        ? `${progress.toFixed(4)}|${activeNodeId ?? ''}|${lightBlend.toFixed(3)}|${spreadScaleX.toFixed(2)}|${spreadScaleY.toFixed(2)}|${spreadScaleZ.toFixed(2)}`
        : '';
      if (reducedMotion && staticSig === lastStaticSignature) {
        return;
      }
      lastStaticSignature = staticSig;

      let anyPulseUpdated = false;

      for (let i = 0; i < edges.length; i++) {
        const runtime = edges[i];
        const cfg = runtime.config;
        const visualState = getEdgeVisualState(cfg, progress, activeNodeId);

        if (visualState === 'HIDDEN') {
          runtime.tubeMesh.visible = false;
          runtime.line.visible = false;
          _pulseScale.set(0, 0, 0);
          _pulseMatrix.compose(_start.set(0, 0, -999), _pulseQuat, _pulseScale);
          pulseInstanced.setMatrixAt(i, _pulseMatrix);
          continue;
        }

        const fromPos = nodePositions.get(cfg.from);
        const toPos = nodePositions.get(cfg.to);
        if (!fromPos || !toPos) continue;

        const reveal = smoothstep(cfg.startProgress, cfg.endProgress, progress);
        if (reveal <= 0.005) {
          runtime.tubeMesh.visible = false;
          runtime.line.visible = false;
          _pulseScale.set(0, 0, 0);
          _pulseMatrix.compose(_start.set(0, 0, -999), _pulseQuat, _pulseScale);
          pulseInstanced.setMatrixAt(i, _pulseMatrix);
          continue;
        }

        runtime.tubeMesh.visible = true;
        runtime.line.visible = true;

        _start.copy(fromPos);
        _end.copy(toPos);

        _tangent.subVectors(_end, _start);
        const dist = _tangent.length();
        if (dist > 0.9) {
          _tangent.divideScalar(dist);
          _start.addScaledVector(_tangent, 0.42);
          _end.addScaledVector(_tangent, -0.42);
        }

        _ctrl.set(
          (_start.x + _end.x) * 0.5 + cfg.curveOffset.x * spreadScaleX,
          (_start.y + _end.y) * 0.5 + cfg.curveOffset.y * spreadScaleY,
          (_start.z + _end.z) * 0.5 + cfg.curveOffset.z * spreadScaleZ,
        );

        const tubePosAttr = runtime.tubeGeo.attributes.position as THREE.BufferAttribute;
        const tubeArr = tubePosAttr.array as Float32Array;
        const linePosAttr = runtime.lineGeo.attributes.position as THREE.BufferAttribute;
        const lineArr = linePosAttr.array as Float32Array;

        const tierRadius =
          visualState === 'EMPHASIZED' ? runtime.radius * 1.25 : runtime.radius;

        for (let seg = 0; seg <= CURVE_SEGMENTS; seg++) {
          const t = seg / CURVE_SEGMENTS;
          evalQuadraticBezier(_start, _ctrl, _end, t, _point);

          const lineBase = seg * 3;
          lineArr[lineBase] = _point.x;
          lineArr[lineBase + 1] = _point.y;
          lineArr[lineBase + 2] = _point.z;

          const tNext = Math.min(1, t + 0.02);
          evalQuadraticBezier(_start, _ctrl, _end, tNext, _nextPoint);
          if (seg === CURVE_SEGMENTS) {
            evalQuadraticBezier(_start, _ctrl, _end, t - 0.02, _nextPoint);
            _tangent.subVectors(_point, _nextPoint).normalize();
          } else {
            _tangent.subVectors(_nextPoint, _point).normalize();
          }

          if (Math.abs(_tangent.y) > 0.92) {
            _normal.crossVectors(_tangent, _refRight).normalize();
          } else {
            _normal.crossVectors(_tangent, _refUp).normalize();
          }
          _binormal.crossVectors(_tangent, _normal).normalize();

          const taper = 0.65 + Math.sin(t * Math.PI) * 0.35;
          const r = tierRadius * taper;

          for (let s = 0; s < RADIAL_SIDES; s++) {
            const c = cosTable[s] * r;
            const sn = sinTable[s] * r;
            const idx = (seg * RADIAL_SIDES + s) * 3;
            tubeArr[idx] = _point.x + _normal.x * c + _binormal.x * sn;
            tubeArr[idx + 1] = _point.y + _normal.y * c + _binormal.y * sn;
            tubeArr[idx + 2] = _point.z + _normal.z * c + _binormal.z * sn;
          }
        }

        tubePosAttr.needsUpdate = true;
        linePosAttr.needsUpdate = true;

        const visibleSegments = Math.max(1, Math.round(CURVE_SEGMENTS * reveal));
        runtime.tubeGeo.setDrawRange(0, visibleSegments * RADIAL_SIDES * 6);
        runtime.lineGeo.setDrawRange(0, visibleSegments + 1);

        const tierMult =
          cfg.tier === 'primary' ? 1.0 : cfg.tier === 'secondary' ? 0.72 : 0.52;

        let targetTubeOpacity = 0.24 * tierMult;
        let targetLineOpacity = 0.28 * tierMult;

        if (visualState === 'EMERGING') {
          targetTubeOpacity = (0.28 + reveal * 0.26) * tierMult;
          targetLineOpacity = (0.2 + reveal * 0.36) * tierMult;
        } else if (visualState === 'EMPHASIZED') {
          targetTubeOpacity = (0.44 + ecosystemBlend * 0.14) * tierMult;
          targetLineOpacity = (0.55 + ecosystemBlend * 0.2) * tierMult;
        } else {
          targetTubeOpacity = 0.26 * tierMult;
          targetLineOpacity = 0.32 * tierMult;
        }

        runtime.tubeMat.opacity = targetTubeOpacity * THREE.MathUtils.lerp(1.0, 1.15, lightBlend);
        runtime.lineMat.opacity = targetLineOpacity * THREE.MathUtils.lerp(1.0, 0.72, lightBlend);
        runtime.lineMat.color.copy(_darkLineColor).lerp(_lightLineColor, lightBlend);

        _edgeScratch.setHex(runtime.baseColorHex);
        _edgeLightScratch.setHex(runtime.lightColorHex);
        if (ecosystemBlend > 0.05 && cfg.tier === 'primary') {
          _edgeScratch.lerp(_targetCyanColor, ecosystemBlend * 0.42);
          _edgeLightScratch.lerp(_lightCyanColor, ecosystemBlend * 0.42);
        }
        runtime.tubeMat.color.copy(_edgeScratch).lerp(_edgeLightScratch, lightBlend);

        if (!reducedMotion && reveal > 0.92 && (visualState === 'EMPHASIZED' || ecosystemBlend > 0.2)) {
          const speed = cfg.tier === 'primary' ? 0.24 : 0.17;
          const tPulse = (elapsed * speed + i * 0.19) % 1;
          evalQuadraticBezier(_start, _ctrl, _end, tPulse, _point);
          const edgeFade = Math.sin(tPulse * Math.PI);
          const s = (0.55 + edgeFade * 0.65) * tierMult;
          _pulseScale.set(s, s, s);
          _pulseMatrix.compose(_point, _pulseQuat, _pulseScale);
          pulseInstanced.setMatrixAt(i, _pulseMatrix);
          anyPulseUpdated = true;
        } else {
          _pulseScale.set(0, 0, 0);
          _pulseMatrix.compose(_start.set(0, 0, -999), _pulseQuat, _pulseScale);
          pulseInstanced.setMatrixAt(i, _pulseMatrix);
          anyPulseUpdated = true;
        }
      }

      if (anyPulseUpdated) {
        pulseInstanced.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      for (let i = 0; i < edges.length; i++) {
        edges[i].tubeGeo.dispose();
        edges[i].tubeMat.dispose();
        edges[i].lineGeo.dispose();
        edges[i].lineMat.dispose();
      }
      pulseGeo.dispose();
      pulseMat.dispose();
    },
  };
}
