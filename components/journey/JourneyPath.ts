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
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _matrix = new THREE.Matrix4();
const _pulsePos = new THREE.Vector3();
const _pulseTan = new THREE.Vector3();

// Restrained professional neon palette (hot pastel cores + rich saturated glow sheaths)
const _violetNeon = new THREE.Color(GROWTH_COLORS.violetHex);
const _blueNeon = new THREE.Color(GROWTH_COLORS.blueHex);
const _cyanNeon = new THREE.Color(GROWTH_COLORS.cyanHex);
const _hotVioletCore = new THREE.Color(0xe9d5ff);
const _hotBlueCore = new THREE.Color(0xbae6fd);
const _hotCyanCore = new THREE.Color(0xcffafe);
const _ringColorScratch = new THREE.Color();
const _ringCoreScratch = new THREE.Color();

/**
 * Builds a sleek, gently arched dark obsidian-indigo ribbon surface sweeping
 * smoothly along the ascending S-curve so the dual-layer neon lines stand out cleanly.
 */
function buildFluidRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  lengthSegments: number,
  widthSegments: number,
  halfWidth: number,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();
  const normalUp = new THREE.Vector3();

  for (let i = 0; i <= lengthSegments; i++) {
    const t = i / lengthSegments;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tan).normalize();
    right.crossVectors(tan, _up).normalize();
    normalUp.crossVectors(right, tan).normalize();

    const widthBreath = 1 + Math.sin(t * Math.PI * 3) * 0.06;
    const hw = halfWidth * widthBreath;

    for (let j = 0; j <= widthSegments; j++) {
      const u = j / widthSegments;
      const lateral = (u * 2 - 1) * hw;
      const arch = Math.cos((u * 2 - 1) * Math.PI * 0.5) * 0.07;

      positions.push(
        pt.x + right.x * lateral + normalUp.x * arch,
        pt.y + right.y * lateral + normalUp.y * arch,
        pt.z + right.z * lateral + normalUp.z * arch,
      );
      uvs.push(u, t);
    }
  }

  const rowStride = widthSegments + 1;
  for (let i = 0; i < lengthSegments; i++) {
    for (let j = 0; j < widthSegments; j++) {
      const a = i * rowStride + j;
      const b = (i + 1) * rowStride + j;
      const c = (i + 1) * rowStride + (j + 1);
      const d = i * rowStride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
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
 * Subtle curved atmospheric depth contours beneath the neon ribbon.
 */
function buildSoftHorizonContours(curve: THREE.CatmullRomCurve3): THREE.BufferGeometry {
  const segments: number[] = [];
  const laneOffsets = [-10.5, -6.2, 6.2, 10.5];
  const samples = 40;

  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();

  for (let l = 0; l < laneOffsets.length; l++) {
    const offset = laneOffsets[l];
    const dropY = -1.7 - Math.abs(offset) * 0.1;
    let prevX = 0;
    let prevY = 0;
    let prevZ = 0;

    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      curve.getPointAt(t, pt);
      curve.getTangentAt(t, tan).normalize();
      right.crossVectors(tan, _up).normalize();

      const wave = Math.sin(t * Math.PI * 3.5 + l * 0.9) * 0.28;
      const x = pt.x + right.x * (offset + wave);
      const y = pt.y + dropY;
      const z = pt.z + right.z * (offset + wave);

      if (i > 0) {
        segments.push(prevX, prevY, prevZ, x, y, z);
      }
      prevX = x;
      prevY = y;
      prevZ = z;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(segments, 3));
  return geo;
}

interface NeonTunnelRingRuntime {
  readonly pivot: THREE.Group;
  readonly arcMesh: THREE.Mesh;
  readonly coreMat: THREE.MeshBasicMaterial;
  readonly glowMat: THREE.MeshBasicMaterial;
  readonly arcCoreMat: THREE.MeshBasicMaterial;
  readonly basePhase: number;
  readonly t: number;
}

/**
 * Constructs the Minimal Architectural Neon 3D Growth Path & Neon Tunnel Corridor:
 * - Deep satin dark ribbon deck providing calm negative space for neon light
 * - Dual-layer neon edge rails (hot inner filament + soft additive neon aura)
 * - Progressive dual-layer neon optical spine illuminating ahead of the traveler
 * - 24 sleek neon capsule velocity streaks gliding smoothly along 3 lanes
 * - 11 proximity-illuminated minimal dual-layer neon tunnel rings framing the journey
 * - Cohesive dual-layer neon Hero Gateway + Summit Constellation Halo
 */
export function createJourneyPath(materials: GrowthMaterialLibrary): JourneyPathHandle {
  const group = new THREE.Group();
  group.name = 'journey-minimal-neon-path';

  const geometries: THREE.BufferGeometry[] = [];
  const ownMaterials: THREE.Material[] = [];

  const pathVectors = JOURNEY_PATH_POINTS.map((p) => new THREE.Vector3(p.x, p.y, p.z));
  const curve = new THREE.CatmullRomCurve3(pathVectors, false, 'catmullrom', 0.5);

  // 1. Ultra-quiet horizon depth contours (minimal background scaffolding)
  const contourGeo = buildSoftHorizonContours(curve);
  geometries.push(contourGeo);
  const contourMat = new THREE.LineBasicMaterial({
    color: 0x1e3463,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  ownMaterials.push(contourMat);
  group.add(new THREE.LineSegments(contourGeo, contourMat));

  // 2. Quiet dark obsidian-indigo ribbon deck (calm surface so neon rails shine crisply)
  const ribbonHalfWidth = 1.56;
  const ribbonGeo = buildFluidRibbonGeometry(curve, 150, 8, ribbonHalfWidth);
  geometries.push(ribbonGeo);

  const ribbonSurfaceMat = new THREE.MeshPhysicalMaterial({
    color: 0x091024,
    emissive: 0x0f1a3a,
    emissiveIntensity: 0.28,
    metalness: 0.42,
    roughness: 0.24,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  ownMaterials.push(ribbonSurfaceMat);
  group.add(new THREE.Mesh(ribbonGeo, ribbonSurfaceMat));

  // Soft neon under-wash hovering just beneath the ribbon
  const underRibbonGeo = buildFluidRibbonGeometry(curve, 100, 4, ribbonHalfWidth * 1.12);
  geometries.push(underRibbonGeo);
  const underRibbonMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.violetHex,
    transparent: true,
    opacity: 0.085,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  ownMaterials.push(underRibbonMat);
  const underRibbonMesh = new THREE.Mesh(underRibbonGeo, underRibbonMat);
  underRibbonMesh.position.y = -0.07;
  group.add(underRibbonMesh);

  // 3. Dual-layer Neon Pathway Rails + Subtle Side Guide Filaments + Progressive Center Neon Spine
  const leftEdgePts: THREE.Vector3[] = [];
  const rightEdgePts: THREE.Vector3[] = [];
  const leftGuidePts: THREE.Vector3[] = [];
  const rightGuidePts: THREE.Vector3[] = [];
  const sampleCount = 96;

  for (let i = 0; i <= sampleCount; i++) {
    const t = i / sampleCount;
    curve.getPointAt(t, _pos);
    curve.getTangentAt(t, _tangent).normalize();
    _right.crossVectors(_tangent, _up).normalize();

    const widthBreath = 1 + Math.sin(t * Math.PI * 3) * 0.06;
    const hw = ribbonHalfWidth * widthBreath;

    leftEdgePts.push(_pos.clone().addScaledVector(_right, -hw));
    rightEdgePts.push(_pos.clone().addScaledVector(_right, hw));

    const outerLift = 0.16;
    const leftGuide = _pos.clone().addScaledVector(_right, -(hw + 0.56));
    leftGuide.y += outerLift;
    leftGuidePts.push(leftGuide);

    const rightGuide = _pos.clone().addScaledVector(_right, hw + 0.56);
    rightGuide.y += outerLift;
    rightGuidePts.push(rightGuide);
  }

  const leftEdgeCurve = new THREE.CatmullRomCurve3(leftEdgePts);
  const rightEdgeCurve = new THREE.CatmullRomCurve3(rightEdgePts);
  const leftGuideCurve = new THREE.CatmullRomCurve3(leftGuidePts);
  const rightGuideCurve = new THREE.CatmullRomCurve3(rightGuidePts);

  const tubeSegs = 180;
  // Crisp inner hot neon cores
  const leftCoreGeo = new THREE.TubeGeometry(leftEdgeCurve, tubeSegs, 0.017, 8, false);
  const rightCoreGeo = new THREE.TubeGeometry(rightEdgeCurve, tubeSegs, 0.017, 8, false);
  // Soft outer neon bloom sheaths
  const leftGlowGeo = new THREE.TubeGeometry(leftEdgeCurve, 150, 0.068, 8, false);
  const rightGlowGeo = new THREE.TubeGeometry(rightEdgeCurve, 150, 0.068, 8, false);
  // Minimal secondary side guide filaments
  const leftGuideGeo = new THREE.TubeGeometry(leftGuideCurve, 130, 0.01, 6, false);
  const rightGuideGeo = new THREE.TubeGeometry(rightGuideCurve, 130, 0.01, 6, false);
  // Dual-layer progressive center neon beam
  const centerCoreGeo = new THREE.TubeGeometry(curve, tubeSegs, 0.022, 8, false);
  const centerGlowGeo = new THREE.TubeGeometry(curve, 150, 0.095, 8, false);

  geometries.push(
    leftCoreGeo,
    rightCoreGeo,
    leftGlowGeo,
    rightGlowGeo,
    leftGuideGeo,
    rightGuideGeo,
    centerCoreGeo,
    centerGlowGeo,
  );

  const railCoreMat = new THREE.MeshBasicMaterial({
    color: 0xe9d5ff,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const railGlowMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.blueHex,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sideGuideMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.violetHex,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const centerCoreMat = new THREE.MeshBasicMaterial({
    color: 0xcffafe,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const centerGlowMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.cyanHex,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ownMaterials.push(railCoreMat, railGlowMat, sideGuideMat, centerCoreMat, centerGlowMat);

  const leftCoreMesh = new THREE.Mesh(leftCoreGeo, railCoreMat);
  const rightCoreMesh = new THREE.Mesh(rightCoreGeo, railCoreMat);
  const leftGlowMesh = new THREE.Mesh(leftGlowGeo, railGlowMat);
  const rightGlowMesh = new THREE.Mesh(rightGlowGeo, railGlowMat);
  const leftGuideMesh = new THREE.Mesh(leftGuideGeo, sideGuideMat);
  const rightGuideMesh = new THREE.Mesh(rightGuideGeo, sideGuideMat);

  const centerCoreMesh = new THREE.Mesh(centerCoreGeo, centerCoreMat);
  centerCoreMesh.position.y = 0.085;
  const centerGlowMesh = new THREE.Mesh(centerGlowGeo, centerGlowMat);
  centerGlowMesh.position.y = 0.085;

  group.add(
    leftGlowMesh,
    rightGlowMesh,
    leftCoreMesh,
    rightCoreMesh,
    leftGuideMesh,
    rightGuideMesh,
    centerGlowMesh,
    centerCoreMesh,
  );

  const totalCenterIndices = centerCoreGeo.index ? centerCoreGeo.index.count : 0;
  const totalGlowIndices = centerGlowGeo.index ? centerGlowGeo.index.count : 0;

  // 4. 11 Minimal Dual-Layer Neon Tunnel Rings with Proximity Illumination
  const tunnelRings: NeonTunnelRingRuntime[] = [];

  const tunnelCoreGeo = new THREE.TorusGeometry(4.35, 0.017, 12, 92);
  const tunnelGlowGeo = new THREE.TorusGeometry(4.35, 0.074, 12, 72);
  const tunnelArcCoreGeo = new THREE.TorusGeometry(4.12, 0.024, 10, 64, Math.PI * 0.52);
  geometries.push(tunnelCoreGeo, tunnelGlowGeo, tunnelArcCoreGeo);

  const ringCount = 11;
  for (let i = 0; i < ringCount; i++) {
    const t = 0.065 + (i / (ringCount - 1)) * 0.8;
    curve.getPointAt(t, _pos);
    curve.getTangentAt(t, _tangent).normalize();

    const pivot = new THREE.Group();
    pivot.position.set(_pos.x, _pos.y + 1.48, _pos.z);

    _nextPos.copy(_pos).add(_tangent);
    _lookMat.lookAt(_pos, _nextPos, _up);
    pivot.quaternion.setFromRotationMatrix(_lookMat);

    // Clean sleek oval architectural tunnel proportion
    const radiusScale = 0.9 + Math.sin(t * Math.PI) * 0.18;
    pivot.scale.set(radiusScale * 1.15, radiusScale * 0.86, 1);

    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glowMat = new THREE.MeshBasicMaterial({
      color: GROWTH_COLORS.blueHex,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const arcCoreMat = new THREE.MeshBasicMaterial({
      color: GROWTH_COLORS.cyanHex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    ownMaterials.push(coreMat, glowMat, arcCoreMat);

    const glowMesh = new THREE.Mesh(tunnelGlowGeo, glowMat);
    const coreMesh = new THREE.Mesh(tunnelCoreGeo, coreMat);
    const arcMesh = new THREE.Mesh(tunnelArcCoreGeo, arcCoreMat);
    arcMesh.rotation.z = i * 1.1;

    pivot.add(glowMesh, coreMesh, arcMesh);
    group.add(pivot);

    tunnelRings.push({
      pivot,
      arcMesh,
      coreMat,
      glowMat,
      arcCoreMat,
      basePhase: i * 0.95,
      t,
    });
  }

  // 5. 24 Sleek Neon Capsule Velocity Streaks gliding smoothly along the 3 neon lanes
  const pulseCount = 24;
  const pulseGeo = new THREE.CapsuleGeometry(0.026, 0.92, 6, 12);
  pulseGeo.rotateX(Math.PI / 2);
  geometries.push(pulseGeo);

  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ownMaterials.push(pulseMat);

  const pulseInstanced = new THREE.InstancedMesh(pulseGeo, pulseMat, pulseCount);
  pulseInstanced.frustumCulled = false;
  pulseInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(pulseInstanced);

  // 6. Minimal Dual-Layer Neon Hero Entrance Gateway
  const heroGroup = new THREE.Group();
  heroGroup.name = 'hero-neon-gateway';
  heroGroup.position.set(0, 0.62, 16.2);

  const heroRingCoreGeo = new THREE.TorusGeometry(3.38, 0.022, 14, 92);
  const heroRingGlowGeo = new THREE.TorusGeometry(3.38, 0.088, 12, 72);
  const heroInnerCoreGeo = new THREE.TorusGeometry(2.82, 0.014, 12, 80);
  const heroArcGeo = new THREE.TorusGeometry(3.1, 0.028, 12, 68, Math.PI * 0.95);
  const heroGlassGeo = new THREE.RingGeometry(2.85, 3.34, 72);
  geometries.push(heroRingCoreGeo, heroRingGlowGeo, heroInnerCoreGeo, heroArcGeo, heroGlassGeo);

  const heroCoreMat = new THREE.MeshBasicMaterial({
    color: 0xe9d5ff,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const heroGlowMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.violetHex,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const heroInnerMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.cyanHex,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const heroArcMat = new THREE.MeshBasicMaterial({
    color: 0xa5f3fc,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ownMaterials.push(heroCoreMat, heroGlowMat, heroInnerMat, heroArcMat);

  const heroRingGlow = new THREE.Mesh(heroRingGlowGeo, heroGlowMat);
  const heroRingCore = new THREE.Mesh(heroRingCoreGeo, heroCoreMat);
  const heroInnerRing = new THREE.Mesh(heroInnerCoreGeo, heroInnerMat);
  const heroPrimaryArc = new THREE.Mesh(heroArcGeo, heroArcMat);
  const heroSecondaryArc = new THREE.Mesh(heroArcGeo, heroCoreMat);
  heroSecondaryArc.rotation.z = Math.PI;
  heroSecondaryArc.scale.setScalar(0.88);
  const heroHalo = new THREE.Mesh(heroGlassGeo, materials.smokedGlass);
  heroHalo.renderOrder = 2;

  heroGroup.add(
    heroRingGlow,
    heroRingCore,
    heroInnerRing,
    heroPrimaryArc,
    heroSecondaryArc,
    heroHalo,
  );
  group.add(heroGroup);

  // 7. Minimal Neon Summit Constellation Halo at ECOSYSTEM_CENTER
  const summitGroup = new THREE.Group();
  summitGroup.name = 'ecosystem-summit-neon-constellation';
  summitGroup.position.set(ECOSYSTEM_CENTER.x, ECOSYSTEM_CENTER.y - 2.35, ECOSYSTEM_CENTER.z);

  const daisCoreGeo = new THREE.TorusGeometry(5.55, 0.022, 12, 96);
  const daisGlowGeo = new THREE.TorusGeometry(5.55, 0.085, 12, 72);
  const daisMidGeo = new THREE.TorusGeometry(4.2, 0.016, 12, 84);
  const backdropCoreGeo = new THREE.TorusGeometry(6.15, 0.02, 12, 96);
  const backdropGlowGeo = new THREE.TorusGeometry(6.15, 0.08, 12, 72);
  geometries.push(daisCoreGeo, daisGlowGeo, daisMidGeo, backdropCoreGeo, backdropGlowGeo);

  const summitCoreMat = new THREE.MeshBasicMaterial({
    color: 0xcffafe,
    transparent: true,
    opacity: 0.25,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const summitGlowMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.cyanHex,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const summitVioletMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.violetHex,
    transparent: true,
    opacity: 0.22,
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
      // Progressive neon optical spine illuminating smoothly ahead of the traveler
      const beamLead = Math.min(1, 0.18 + progress * 0.92);
      const drawCore = Math.floor((totalCenterIndices * beamLead) / 3) * 3;
      const drawGlow = Math.floor((totalGlowIndices * beamLead) / 3) * 3;
      centerCoreGeo.setDrawRange(0, drawCore);
      centerGlowGeo.setDrawRange(0, drawGlow);

      // Cohesive chromatic neon ascent: Violet Neon -> Electric Blue Neon -> Luminous Cyan Neon
      const blueBlend = smoothstep(0.12, 0.54, progress);
      const cyanBlend = smoothstep(0.68, 0.95, progress);

      railGlowMat.color
        .copy(_violetNeon)
        .lerp(_blueNeon, blueBlend)
        .lerp(_cyanNeon, cyanBlend * 0.85);
      railCoreMat.color
        .copy(_hotVioletCore)
        .lerp(_hotBlueCore, blueBlend)
        .lerp(_hotCyanCore, cyanBlend);

      centerGlowMat.color
        .copy(_violetNeon)
        .lerp(_blueNeon, blueBlend)
        .lerp(_cyanNeon, cyanBlend);
      centerCoreMat.color
        .copy(_hotVioletCore)
        .lerp(_hotBlueCore, blueBlend)
        .lerp(_hotCyanCore, cyanBlend);
      centerGlowMat.opacity = 0.28 + cyanBlend * 0.16;

      sideGuideMat.color.copy(_violetNeon).lerp(_cyanNeon, cyanBlend);
      underRibbonMat.color
        .copy(_violetNeon)
        .lerp(_blueNeon, blueBlend)
        .lerp(_cyanNeon, cyanBlend);

      summitCoreMat.opacity = 0.22 + cyanBlend * 0.68;
      summitGlowMat.opacity = 0.12 + cyanBlend * 0.32;
      summitVioletMat.opacity = 0.16 + cyanBlend * 0.36;

      // Proximity-illuminated minimal neon tunnel rings: rings ignite cleanly as you approach
      for (let i = 0; i < tunnelRings.length; i++) {
        const ring = tunnelRings[i];
        const ringBlue = smoothstep(0.1, 0.55, ring.t);
        const ringCyan = smoothstep(0.62, 0.9, ring.t);

        // Smooth Gaussian proximity wave centered slightly ahead of camera progress
        const distT = ring.t - (progress + 0.055);
        const proximity = Math.exp(-(distT * distT) * 34);

        _ringColorScratch
          .copy(_violetNeon)
          .lerp(_blueNeon, ringBlue)
          .lerp(_cyanNeon, ringCyan);
        _ringCoreScratch
          .copy(_hotVioletCore)
          .lerp(_hotBlueCore, ringBlue)
          .lerp(_hotCyanCore, ringCyan);

        ring.glowMat.color.copy(_ringColorScratch);
        ring.coreMat.color.copy(_ringCoreScratch);
        ring.arcCoreMat.color.copy(_ringColorScratch).lerp(_hotCyanCore, 0.45);

        ring.coreMat.opacity = 0.28 + proximity * 0.66;
        ring.glowMat.opacity = 0.1 + proximity * 0.28;
        ring.arcCoreMat.opacity = 0.38 + proximity * 0.54;

        if (!reducedMotion) {
          const dir = i % 2 === 0 ? 1 : -1;
          ring.arcMesh.rotation.z = ring.basePhase + elapsed * 0.22 * dir;
        }
      }

      // Stream 24 neon capsule velocity streaks along the 3 neon lanes
      for (let i = 0; i < pulseCount; i++) {
        const lane = (i % 3) - 1;
        const speed = lane === 0 ? 0.066 : 0.048;
        const baseOffset = i / pulseCount;
        const t = reducedMotion
          ? baseOffset * 0.92 + 0.02
          : ((baseOffset + elapsed * speed) % 0.94) + 0.02;

        curve.getPointAt(t, _pulsePos);
        curve.getTangentAt(t, _pulseTan).normalize();
        _right.crossVectors(_pulseTan, _up).normalize();

        const widthBreath = 1 + Math.sin(t * Math.PI * 3) * 0.06;
        if (lane !== 0) {
          _pulsePos.addScaledVector(_right, lane * ribbonHalfWidth * widthBreath);
          _pulsePos.y += 0.03;
        } else {
          _pulsePos.y += 0.1;
        }

        _nextPos.copy(_pulsePos).add(_pulseTan);
        _lookMat.lookAt(_pulsePos, _nextPos, _up);
        _quat.setFromRotationMatrix(_lookMat);

        const edgeFade = Math.sin(t * Math.PI);
        const lengthStretch = lane === 0 ? 0.78 + edgeFade * 1.25 : 0.6 + edgeFade * 0.9;
        _scale.set(1, 1, lengthStretch);
        _matrix.compose(_pulsePos, _quat, _scale);
        pulseInstanced.setMatrixAt(i, _matrix);
      }
      pulseInstanced.instanceMatrix.needsUpdate = true;

      if (!reducedMotion) {
        heroPrimaryArc.rotation.z = elapsed * 0.16;
        heroSecondaryArc.rotation.z = Math.PI - elapsed * 0.2;
        heroInnerRing.rotation.y = Math.sin(elapsed * 0.25) * 0.08;
        verticalCore.rotation.z = elapsed * 0.04;
      }
    },
    dispose() {
      for (let i = 0; i < geometries.length; i++) {
        geometries[i].dispose();
      }
      for (let i = 0; i < ownMaterials.length; i++) {
        ownMaterials[i].dispose();
      }
    },
  };
}
