import * as THREE from 'three';
import { GROWTH_COLORS } from '../config/scene-settings';
import type { GrowthMaterialLibrary } from '../materials';
import type { NodeIconHandle } from './types';

/**
 * NODE 04 — CONVERSION
 * Two distinct curved 3D pathways approaching from separate spatial directions
 * and converging into a single luminous cyan destination point.
 */
export function createConversionIcon(materials: GrowthMaterialLibrary): NodeIconHandle {
  const group = new THREE.Group();
  group.name = 'icon-conversion';

  const cyanDestMat = materials.createEmissiveAccent(GROWTH_COLORS.cyanHex, 0.35);
  const blueTrailMat = materials.createEmissiveAccent(GROWTH_COLORS.blueHex, 0.4);

  const destination = new THREE.Vector3(0.42, 0.0, 0.04);

  // Pathway A: sweeps in from upper-left-front
  const curveA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 0.46, 0.34),
    new THREE.Vector3(-0.22, 0.34, 0.24),
    new THREE.Vector3(0.08, 0.14, 0.12),
    destination.clone(),
  ]);

  // Pathway B: sweeps in from lower-left-rear
  const curveB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.54, -0.44, -0.34),
    new THREE.Vector3(-0.18, -0.32, -0.22),
    new THREE.Vector3(0.1, -0.14, -0.06),
    destination.clone(),
  ]);

  const tubularSegments = 40;
  const radialSegments = 10;

  const tubeAGeo = new THREE.TubeGeometry(curveA, tubularSegments, 0.036, radialSegments, false);
  const tubeBGeo = new THREE.TubeGeometry(curveB, tubularSegments, 0.036, radialSegments, false);
  const innerTubeAGeo = new THREE.TubeGeometry(curveA, tubularSegments, 0.015, 8, false);
  const innerTubeBGeo = new THREE.TubeGeometry(curveB, tubularSegments, 0.015, 8, false);

  const pathA = new THREE.Mesh(tubeAGeo, materials.titaniumDark);
  const pathB = new THREE.Mesh(tubeBGeo, materials.gunmetalSatin);
  const corePathA = new THREE.Mesh(innerTubeAGeo, blueTrailMat);
  const corePathB = new THREE.Mesh(innerTubeBGeo, cyanDestMat);

  group.add(pathA, pathB, corePathA, corePathB);

  // Entry origin collars at the beginning of each pathway
  const originGeo = new THREE.SphereGeometry(0.06, 14, 12);
  const originA = new THREE.Mesh(originGeo, materials.obsidianMatte);
  originA.position.set(-0.56, 0.46, 0.34);
  const originB = new THREE.Mesh(originGeo, materials.obsidianMatte);
  originB.position.set(-0.54, -0.44, -0.34);
  group.add(originA, originB);

  // Shared convergence destination assembly
  const destGroup = new THREE.Group();
  destGroup.position.copy(destination);

  const destCoreGeo = new THREE.OctahedronGeometry(0.135, 1);
  const destHousingGeo = new THREE.TorusGeometry(0.205, 0.022, 12, 36);
  const destShroudGeo = new THREE.SphereGeometry(0.19, 20, 16);

  const destCore = new THREE.Mesh(destCoreGeo, cyanDestMat);
  const destHousing = new THREE.Mesh(destHousingGeo, materials.titaniumDark);
  destHousing.rotation.y = Math.PI / 2;
  const destShroud = new THREE.Mesh(destShroudGeo, materials.smokedGlass);
  destShroud.renderOrder = 2;

  destGroup.add(destCore, destHousing, destShroud);
  group.add(destGroup);

  const totalIndicesOuter = tubeAGeo.index ? tubeAGeo.index.count : 0;
  const totalIndicesInner = innerTubeAGeo.index ? innerTubeAGeo.index.count : 0;

  const geometries: THREE.BufferGeometry[] = [
    tubeAGeo,
    tubeBGeo,
    innerTubeAGeo,
    innerTubeBGeo,
    originGeo,
    destCoreGeo,
    destHousingGeo,
    destShroudGeo,
  ];

  return {
    group,
    update(activation, focusEmphasis, elapsed, reducedMotion) {
      // Progressive draw-range reveal along both curved pathways toward destination
      const pathProgress = 0.22 + activation * 0.78;
      // Align index count to triangle triplets (multiple of 3)
      const outerCount = Math.floor((totalIndicesOuter * pathProgress) / 3) * 3;
      const innerCount = Math.floor((totalIndicesInner * pathProgress) / 3) * 3;

      tubeAGeo.setDrawRange(0, outerCount);
      tubeBGeo.setDrawRange(0, outerCount);
      innerTubeAGeo.setDrawRange(0, innerCount);
      innerTubeBGeo.setDrawRange(0, innerCount);

      // Destination illuminates sharply once pathways converge (> 0.65 activation)
      const convergenceGlow = THREE.MathUtils.clamp((activation - 0.45) / 0.55, 0, 1);
      destCore.scale.setScalar(0.68 + convergenceGlow * 0.42 + focusEmphasis * 0.08);
      destHousing.rotation.z = reducedMotion ? 0 : elapsed * 0.35;
      destCore.rotation.y = reducedMotion ? 0 : elapsed * 0.5;

      blueTrailMat.emissiveIntensity = 0.3 + activation * 0.85 + focusEmphasis * 0.45;
      cyanDestMat.emissiveIntensity = 0.25 + convergenceGlow * 1.75 + focusEmphasis * 0.85;
    },
    dispose() {
      for (let i = 0; i < geometries.length; i++) {
        geometries[i].dispose();
      }
    },
  };
}
