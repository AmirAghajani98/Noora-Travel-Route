import * as THREE from 'three';
import { GROWTH_COLORS } from '../config/scene-settings';
import type { GrowthMaterialLibrary } from '../materials';
import type { NodeIconHandle } from './types';

/**
 * NODE 02 — PRESENCE
 * A precision-engineered dominant orbital ring surrounding a luminous central
 * sphere, accented by a slender secondary orbital track and electric-blue highlights.
 */
export function createPresenceIcon(materials: GrowthMaterialLibrary): NodeIconHandle {
  const group = new THREE.Group();
  group.name = 'icon-presence';

  const blueCoreMat = materials.createEmissiveAccent(GROWTH_COLORS.blueHex, 0.55);
  const blueRimMat = materials.createEmissiveAccent(GROWTH_COLORS.blueHex, 0.35);

  // Dominant precision orbital ring assembly
  const mainRingGroup = new THREE.Group();
  const mainTorusGeo = new THREE.TorusGeometry(0.62, 0.048, 20, 64);
  const innerBevelGeo = new THREE.TorusGeometry(0.57, 0.016, 12, 64);
  const notchGeo = new THREE.BoxGeometry(0.11, 0.065, 0.09);

  const mainRingMesh = new THREE.Mesh(mainTorusGeo, materials.titaniumDark);
  mainRingGroup.add(mainRingMesh);

  const innerLightRing = new THREE.Mesh(innerBevelGeo, blueRimMat);
  mainRingGroup.add(innerLightRing);

  // 2 opposing machined registration clasps on the main ring
  const claspA = new THREE.Mesh(notchGeo, materials.gunmetalSatin);
  claspA.position.set(0.62, 0, 0);
  mainRingGroup.add(claspA);

  const claspB = new THREE.Mesh(notchGeo, materials.gunmetalSatin);
  claspB.position.set(-0.62, 0, 0);
  mainRingGroup.add(claspB);

  mainRingGroup.rotation.set(0.95, 0.35, 0.22);
  group.add(mainRingGroup);

  // Secondary slender orbital ring with micro satellite beacon
  const secondaryRingGroup = new THREE.Group();
  const secondaryTorusGeo = new THREE.TorusGeometry(0.45, 0.016, 12, 56);
  const satelliteGeo = new THREE.SphereGeometry(0.048, 16, 16);

  const secondaryMesh = new THREE.Mesh(secondaryTorusGeo, materials.gunmetalSatin);
  secondaryRingGroup.add(secondaryMesh);

  const satellite = new THREE.Mesh(satelliteGeo, blueCoreMat);
  satellite.position.set(0.45, 0, 0);
  secondaryRingGroup.add(satellite);

  secondaryRingGroup.rotation.set(-0.72, 0.5, 0.4);
  group.add(secondaryRingGroup);

  // Luminous central sphere encased in subtle smoked-glass shroud
  const coreSphereGeo = new THREE.SphereGeometry(0.21, 28, 24);
  const coreShroudGeo = new THREE.SphereGeometry(0.285, 24, 20);
  const coreCollarGeo = new THREE.TorusGeometry(0.27, 0.014, 10, 40);

  const coreSphere = new THREE.Mesh(coreSphereGeo, blueCoreMat);
  group.add(coreSphere);

  const coreShroud = new THREE.Mesh(coreShroudGeo, materials.smokedGlass);
  coreShroud.renderOrder = 2;
  group.add(coreShroud);

  const coreCollar = new THREE.Mesh(coreCollarGeo, materials.obsidianMatte);
  coreCollar.rotation.x = Math.PI / 2;
  group.add(coreCollar);

  const geometries: THREE.BufferGeometry[] = [
    mainTorusGeo,
    innerBevelGeo,
    notchGeo,
    secondaryTorusGeo,
    satelliteGeo,
    coreSphereGeo,
    coreShroudGeo,
    coreCollarGeo,
  ];

  return {
    group,
    update(activation, focusEmphasis, elapsed, reducedMotion) {
      // Controlled orbital rotation & ring alignment
      const spin = reducedMotion ? 0 : elapsed * (0.28 + activation * 0.22);
      mainRingGroup.rotation.x = 0.92 - activation * 0.14;
      mainRingGroup.rotation.y = 0.32 + spin * 0.45;
      mainRingGroup.rotation.z = 0.22 + activation * 0.24;

      secondaryRingGroup.rotation.x = -0.74 + activation * 0.22;
      secondaryRingGroup.rotation.y = 0.5 - spin * 0.65;
      secondaryRingGroup.rotation.z = 0.4 + spin * 0.2;

      // Central sphere becomes more prominent on activation
      const coreScale = 0.78 + activation * 0.34 + focusEmphasis * 0.08;
      coreSphere.scale.setScalar(coreScale);
      coreShroud.scale.setScalar(0.86 + activation * 0.16);

      blueCoreMat.emissiveIntensity = 0.5 + activation * 1.3 + focusEmphasis * 0.7;
      blueRimMat.emissiveIntensity = 0.25 + activation * 0.85 + focusEmphasis * 0.45;
    },
    dispose() {
      for (let i = 0; i < geometries.length; i++) {
        geometries[i].dispose();
      }
    },
  };
}
