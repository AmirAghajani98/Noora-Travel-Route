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
const _cyanColor = new THREE.Color(GROWTH_COLORS.cyanHex);
const _blueColor = new THREE.Color(GROWTH_COLORS.blueHex);
const _violetColor = new THREE.Color(GROWTH_COLORS.violetHex);

/**
 * Builds a subtle, minimal architectural digital coordinate grid that slopes gently
 * upward beneath the ascending growth path to communicate altitude, scale, and precision.
 */
function buildDigitalCoordinateGrid(): THREE.BufferGeometry {
  const lines: number[] = [];
  const zStart = 32;
  const zEnd = -124;
  const xExtent = 22;
  const yStart = -4.2;
  const yEnd = 5.4;

  const yAtZ = (z: number) => {
    const t = (zStart - z) / (zStart - zEnd);
    return yStart + (yEnd - yStart) * t;
  };

  // Longitudinal perspective guide lines
  for (let x = -xExtent; x <= xExtent; x += 4) {
    lines.push(x, yAtZ(zStart), zStart, x, yAtZ(zEnd), zEnd);
  }

  // Transverse altitude datum lines
  for (let z = zStart; z >= zEnd; z -= 6) {
    const y = yAtZ(z);
    lines.push(-xExtent, y, z, xExtent, y, z);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  return geo;
}

/**
 * Constructs the ascending minimal digital-tech 3D growth trajectory:
 * - Sloped architectural digital coordinate grid floor
 * - Twin dark-titanium guide rails + progressive luminous centerline spine
 * - 18 instanced streaming optical light pulses traveling upward along the growth curve
 * - 58 instanced minimal cantilevered stepping platforms & hairline luminous trims
 * - 10 open architectural monolithic tech portal frames & vertical elevation ticks
 * - Minimal Hero gateway + Summit Integrated Ecosystem datum halo
 */
export function createJourneyPath(materials: GrowthMaterialLibrary): JourneyPathHandle {
  const group = new THREE.Group();
  group.name = 'journey-digital-growth-path';

  const geometries: THREE.BufferGeometry[] = [];
  const ownMaterials: THREE.Material[] = [];

  const pathVectors = JOURNEY_PATH_POINTS.map((p) => new THREE.Vector3(p.x, p.y, p.z));
  const curve = new THREE.CatmullRomCurve3(pathVectors, false, 'catmullrom', 0.45);

  // 1. Minimal digital coordinate plane receding into atmospheric depth
  const gridGeo = buildDigitalCoordinateGrid();
  geometries.push(gridGeo);
  const gridMat = new THREE.LineBasicMaterial({
    color: 0x1e3059,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  ownMaterials.push(gridMat);
  const gridLines = new THREE.LineSegments(gridGeo, gridMat);
  group.add(gridLines);

  // 2. Twin structural metallic guide rails & ascending luminous optical spine
  const leftRailPts: THREE.Vector3[] = [];
  const rightRailPts: THREE.Vector3[] = [];
  const sampleCount = 80;
  const railHalfWidth = 1.48;

  for (let i = 0; i <= sampleCount; i++) {
    const t = i / sampleCount;
    curve.getPointAt(t, _pos);
    curve.getTangentAt(t, _tangent).normalize();
    _right.crossVectors(_tangent, _up).normalize();

    leftRailPts.push(_pos.clone().addScaledVector(_right, -railHalfWidth));
    rightRailPts.push(_pos.clone().addScaledVector(_right, railHalfWidth));
  }

  const leftCurve = new THREE.CatmullRomCurve3(leftRailPts);
  const rightCurve = new THREE.CatmullRomCurve3(rightRailPts);

  const railTubularSegments = 168;
  const leftRailGeo = new THREE.TubeGeometry(leftCurve, railTubularSegments, 0.022, 6, false);
  const rightRailGeo = new THREE.TubeGeometry(rightCurve, railTubularSegments, 0.022, 6, false);
  const centerLightGeo = new THREE.TubeGeometry(curve, railTubularSegments, 0.022, 6, false);
  geometries.push(leftRailGeo, rightRailGeo, centerLightGeo);

  const leftRailMesh = new THREE.Mesh(leftRailGeo, materials.gunmetalSatin);
  const rightRailMesh = new THREE.Mesh(rightRailGeo, materials.gunmetalSatin);
  group.add(leftRailMesh, rightRailMesh);

  const centerLightMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.blueHex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ownMaterials.push(centerLightMat);
  const centerLightMesh = new THREE.Mesh(centerLightGeo, centerLightMat);
  group.add(centerLightMesh);
  const totalCenterIndices = centerLightGeo.index ? centerLightGeo.index.count : 0;

  // 3. InstancedMesh of 58 thin, precision cantilevered stepping decks along the rising curve
  const slabCount = 58;
  const slabGeo = new THREE.BoxGeometry(2.74, 0.065, 0.44);
  const trimGeo = new THREE.BoxGeometry(2.8, 0.018, 0.04);
  geometries.push(slabGeo, trimGeo);

  const slabInstanced = new THREE.InstancedMesh(slabGeo, materials.titaniumDark, slabCount);
  const trimMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.violetHex,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ownMaterials.push(trimMat);
  const trimInstanced = new THREE.InstancedMesh(trimGeo, trimMat, slabCount);

  for (let i = 0; i < slabCount; i++) {
    const t = 0.015 + (i / (slabCount - 1)) * 0.92;
    curve.getPointAt(t, _pos);
    curve.getTangentAt(t, _tangent).normalize();

    _nextPos.copy(_pos).add(_tangent);
    _lookMat.lookAt(_pos, _nextPos, _up);
    _quat.setFromRotationMatrix(_lookMat);

    const widthScale = i % 5 === 0 ? 1.24 : 0.94;
    _scale.set(widthScale, 1, 1);
    _matrix.compose(_pos, _quat, _scale);
    slabInstanced.setMatrixAt(i, _matrix);

    _pos.y += 0.036;
    _matrix.compose(_pos, _quat, _scale);
    trimInstanced.setMatrixAt(i, _matrix);
  }
  slabInstanced.instanceMatrix.needsUpdate = true;
  slabInstanced.computeBoundingSphere();
  trimInstanced.instanceMatrix.needsUpdate = true;
  trimInstanced.computeBoundingSphere();
  group.add(slabInstanced, trimInstanced);

  // 4. Open minimal geometric tech portal frames (clean architectural monoliths, zero tunnel clutter)
  const portalCount = 10;
  const stileGeo = new THREE.BoxGeometry(0.085, 5.2, 0.14);
  const beamGeo = new THREE.BoxGeometry(7.2, 0.07, 0.14);
  const beamLightGeo = new THREE.BoxGeometry(6.4, 0.02, 0.03);
  geometries.push(stileGeo, beamGeo, beamLightGeo);

  const stilesInstanced = new THREE.InstancedMesh(
    stileGeo,
    materials.obsidianMatte,
    portalCount * 2,
  );
  const beamsInstanced = new THREE.InstancedMesh(beamGeo, materials.titaniumDark, portalCount);
  const portalLightMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.blueHex,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ownMaterials.push(portalLightMat);
  const beamLightsInstanced = new THREE.InstancedMesh(
    beamLightGeo,
    portalLightMat,
    portalCount,
  );

  for (let i = 0; i < portalCount; i++) {
    const t = 0.07 + (i / (portalCount - 1)) * 0.82;
    curve.getPointAt(t, _pos);
    curve.getTangentAt(t, _tangent).normalize();
    _right.crossVectors(_tangent, _up).normalize();

    _nextPos.copy(_pos).add(_tangent);
    _lookMat.lookAt(_pos, _nextPos, _up);
    _quat.setFromRotationMatrix(_lookMat);

    // Left and right vertical architectural stiles
    const leftStilePos = _pos.clone().addScaledVector(_right, -3.55);
    leftStilePos.y += 2.1;
    _scale.set(1, 1, 1);
    _matrix.compose(leftStilePos, _quat, _scale);
    stilesInstanced.setMatrixAt(i * 2, _matrix);

    const rightStilePos = _pos.clone().addScaledVector(_right, 3.55);
    rightStilePos.y += 2.1;
    _matrix.compose(rightStilePos, _quat, _scale);
    stilesInstanced.setMatrixAt(i * 2 + 1, _matrix);

    // Top lintel beam + hairline light strip
    const beamPos = _pos.clone();
    beamPos.y += 4.65;
    _matrix.compose(beamPos, _quat, _scale);
    beamsInstanced.setMatrixAt(i, _matrix);

    beamPos.y -= 0.055;
    _matrix.compose(beamPos, _quat, _scale);
    beamLightsInstanced.setMatrixAt(i, _matrix);
  }
  stilesInstanced.instanceMatrix.needsUpdate = true;
  stilesInstanced.computeBoundingSphere();
  beamsInstanced.instanceMatrix.needsUpdate = true;
  beamsInstanced.computeBoundingSphere();
  beamLightsInstanced.instanceMatrix.needsUpdate = true;
  beamLightsInstanced.computeBoundingSphere();
  group.add(stilesInstanced, beamsInstanced, beamLightsInstanced);

  // 5. Streaming minimal optical light pulses gliding upward along the growth spine
  const pulseCount = 18;
  const pulseGeo = new THREE.BoxGeometry(0.055, 0.032, 0.95);
  geometries.push(pulseGeo);
  const pulseMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.cyanHex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ownMaterials.push(pulseMat);
  const pulseInstanced = new THREE.InstancedMesh(pulseGeo, pulseMat, pulseCount);
  pulseInstanced.frustumCulled = false;
  pulseInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(pulseInstanced);

  // 6. Minimal Hero Entrance Architecture (Section 01 — Gateway to the Growth Path)
  const heroGroup = new THREE.Group();
  heroGroup.name = 'hero-digital-gateway';
  heroGroup.position.set(0, 0.35, 16.4);

  const heroOuterRingGeo = new THREE.TorusGeometry(3.25, 0.068, 16, 72);
  const heroInnerRingGeo = new THREE.TorusGeometry(2.55, 0.028, 12, 64);
  const heroAccentArcGeo = new THREE.TorusGeometry(2.9, 0.016, 10, 64, Math.PI * 1.35);
  const heroGlassHaloGeo = new THREE.RingGeometry(2.6, 3.18, 64);
  const heroFrameGeo = new THREE.BoxGeometry(0.14, 5.2, 0.22);
  geometries.push(
    heroOuterRingGeo,
    heroInnerRingGeo,
    heroAccentArcGeo,
    heroGlassHaloGeo,
    heroFrameGeo,
  );

  const heroVioletAccent = materials.createEmissiveAccent(GROWTH_COLORS.violetHex, 0.95);
  const heroBlueAccent = materials.createEmissiveAccent(GROWTH_COLORS.blueHex, 0.75);

  const heroOuterRing = new THREE.Mesh(heroOuterRingGeo, materials.titaniumDark);
  const heroInnerRing = new THREE.Mesh(heroInnerRingGeo, materials.gunmetalSatin);
  const heroAccentArc = new THREE.Mesh(heroAccentArcGeo, heroVioletAccent);
  const heroSecondaryArc = new THREE.Mesh(heroAccentArcGeo, heroBlueAccent);
  heroSecondaryArc.rotation.z = Math.PI;
  heroSecondaryArc.scale.setScalar(0.84);

  const heroGlass = new THREE.Mesh(heroGlassHaloGeo, materials.smokedGlass);
  heroGlass.renderOrder = 2;

  const leftMonolith = new THREE.Mesh(heroFrameGeo, materials.obsidianMatte);
  leftMonolith.position.set(-3.95, 0.2, -0.3);
  const rightMonolith = new THREE.Mesh(heroFrameGeo, materials.obsidianMatte);
  rightMonolith.position.set(3.95, 0.2, -0.3);

  heroGroup.add(
    heroOuterRing,
    heroInnerRing,
    heroAccentArc,
    heroSecondaryArc,
    heroGlass,
    leftMonolith,
    rightMonolith,
  );
  group.add(heroGroup);

  // 7. Summit Integrated Ecosystem Datum Ring (Peak of the Ascending Growth Trajectory)
  const summitGroup = new THREE.Group();
  summitGroup.name = 'ecosystem-summit-datum';
  summitGroup.position.set(
    ECOSYSTEM_CENTER.x,
    ECOSYSTEM_CENTER.y - 2.6,
    ECOSYSTEM_CENTER.z,
  );

  const daisOuterGeo = new THREE.TorusGeometry(5.6, 0.055, 12, 80);
  const daisInnerGeo = new THREE.TorusGeometry(3.85, 0.024, 10, 64);
  const daisGlowGeo = new THREE.TorusGeometry(4.75, 0.016, 8, 72);
  const backdropHaloGeo = new THREE.TorusGeometry(6.3, 0.018, 10, 80);
  geometries.push(daisOuterGeo, daisInnerGeo, daisGlowGeo, backdropHaloGeo);

  const daisCyanMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.cyanHex,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ownMaterials.push(daisCyanMat);

  const daisOuter = new THREE.Mesh(daisOuterGeo, materials.titaniumDark);
  daisOuter.rotation.x = Math.PI / 2;
  const daisInner = new THREE.Mesh(daisInnerGeo, materials.gunmetalSatin);
  daisInner.rotation.x = Math.PI / 2;
  const daisGlow = new THREE.Mesh(daisGlowGeo, daisCyanMat);
  daisGlow.rotation.x = Math.PI / 2;

  const verticalHalo = new THREE.Mesh(backdropHaloGeo, daisCyanMat);
  verticalHalo.position.set(0, 2.6, -2.5);

  summitGroup.add(daisOuter, daisInner, daisGlow, verticalHalo);
  group.add(summitGroup);

  return {
    group,
    curve,
    update(progress, elapsed, reducedMotion) {
      // Progressive centerline optical spine illuminating ahead of the user
      const beamLead = Math.min(1, 0.16 + progress * 0.94);
      const drawIndices = Math.floor((totalCenterIndices * beamLead) / 3) * 3;
      centerLightGeo.setDrawRange(0, drawIndices);

      // Smooth chromatic progression along altitude: Violet -> Electric Blue -> Summit Cyan
      const blueBlend = smoothstep(0.12, 0.55, progress);
      const cyanBlend = smoothstep(0.72, 0.95, progress);
      centerLightMat.color
        .copy(_violetColor)
        .lerp(_blueColor, blueBlend)
        .lerp(_cyanColor, cyanBlend);
      centerLightMat.opacity = 0.58 + cyanBlend * 0.28;

      trimMat.color.copy(_violetColor).lerp(_blueColor, blueBlend);
      portalLightMat.color.copy(_blueColor).lerp(_cyanColor, cyanBlend);
      portalLightMat.opacity = 0.24 + progress * 0.22;

      daisCyanMat.opacity = 0.14 + cyanBlend * 0.5;
      gridMat.opacity = 0.22 + progress * 0.12;

      // Update streaming digital data pulses ascending along the twin rails & center spine
      for (let i = 0; i < pulseCount; i++) {
        const lane = (i % 3) - 1; // -1 left rail, 0 center spine, +1 right rail
        const speed = lane === 0 ? 0.055 : 0.042;
        const baseOffset = i / pulseCount;
        const t = reducedMotion
          ? baseOffset * 0.94
          : (baseOffset + elapsed * speed) % 0.96;

        curve.getPointAt(t, _pulsePos);
        curve.getTangentAt(t, _pulseTan).normalize();
        _right.crossVectors(_pulseTan, _up).normalize();

        if (lane !== 0) {
          _pulsePos.addScaledVector(_right, lane * railHalfWidth);
        }
        _pulsePos.y += 0.06;

        _nextPos.copy(_pulsePos).add(_pulseTan);
        _lookMat.lookAt(_pulsePos, _nextPos, _up);
        _quat.setFromRotationMatrix(_lookMat);

        const edgeFade = Math.sin(t * Math.PI);
        _scale.set(1, 1, 0.55 + edgeFade * 0.9);
        _matrix.compose(_pulsePos, _quat, _scale);
        pulseInstanced.setMatrixAt(i, _matrix);
      }
      pulseInstanced.instanceMatrix.needsUpdate = true;

      if (!reducedMotion) {
        heroAccentArc.rotation.z = elapsed * 0.14;
        heroSecondaryArc.rotation.z = Math.PI - elapsed * 0.19;
        heroInnerRing.rotation.y = Math.sin(elapsed * 0.25) * 0.1;
        verticalHalo.rotation.z = elapsed * 0.04;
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
