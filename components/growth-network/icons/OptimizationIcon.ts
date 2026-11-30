import * as THREE from 'three';
import { GROWTH_COLORS } from '../config/scene-settings';
import type { GrowthMaterialLibrary } from '../materials';
import type { NodeIconHandle } from './types';

/**
 * NODE 05 — OPTIMIZATION
 * Compact precision calibration mechanism consisting of interlocking
 * machined rings and a central precision spindle axis (no cogwheels).
 */
export function createOptimizationIcon(materials: GrowthMaterialLibrary): NodeIconHandle {
  const group = new THREE.Group();
  group.name = 'icon-optimization';

  const violetAccent = materials.createEmissiveAccent(GROWTH_COLORS.violetHex, 0.4);
  const blueAccent = materials.createEmissiveAccent(GROWTH_COLORS.blueHex, 0.45);

  const geometries: THREE.BufferGeometry[] = [];

  // Central machined vertical spindle axis + end caps
  const axisGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.12, 20);
  const capGeo = new THREE.CylinderGeometry(0.095, 0.085, 0.09, 20);
  const coreRingGeo = new THREE.TorusGeometry(0.11, 0.018, 12, 32);
  geometries.push(axisGeo, capGeo, coreRingGeo);

  const axisMesh = new THREE.Mesh(axisGeo, materials.gunmetalSatin);
  const topCap = new THREE.Mesh(capGeo, materials.obsidianMatte);
  topCap.position.y = 0.56;
  const bottomCap = new THREE.Mesh(capGeo, materials.obsidianMatte);
  bottomCap.position.y = -0.56;
  const centerDatumRing = new THREE.Mesh(coreRingGeo, blueAccent);
  centerDatumRing.rotation.x = Math.PI / 2;

  group.add(axisMesh, topCap, bottomCap, centerDatumRing);

  // Outer precision bezel ring with 4 calibration index lugs
  const outerRingGroup = new THREE.Group();
  const outerTorusGeo = new THREE.TorusGeometry(0.56, 0.044, 16, 56);
  const lugGeo = new THREE.BoxGeometry(0.085, 0.055, 0.11);
  const outerSeamGeo = new THREE.TorusGeometry(0.515, 0.012, 10, 56);
  geometries.push(outerTorusGeo, lugGeo, outerSeamGeo);

  outerRingGroup.add(new THREE.Mesh(outerTorusGeo, materials.titaniumDark));
  outerRingGroup.add(new THREE.Mesh(outerSeamGeo, violetAccent));

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const lug = new THREE.Mesh(lugGeo, materials.obsidianMatte);
    lug.position.set(Math.cos(angle) * 0.56, Math.sin(angle) * 0.56, 0);
    lug.rotation.z = angle;
    outerRingGroup.add(lug);
  }
  group.add(outerRingGroup);

  // Middle interlocking gimbal ring
  const midRingGroup = new THREE.Group();
  const midTorusGeo = new THREE.TorusGeometry(0.41, 0.036, 14, 48);
  const midAccentGeo = new THREE.TorusGeometry(0.37, 0.012, 10, 48);
  const pinGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.16, 10);
  geometries.push(midTorusGeo, midAccentGeo, pinGeo);

  midRingGroup.add(new THREE.Mesh(midTorusGeo, materials.gunmetalSatin));
  midRingGroup.add(new THREE.Mesh(midAccentGeo, blueAccent));

  const pinL = new THREE.Mesh(pinGeo, materials.titaniumDark);
  pinL.position.set(-0.46, 0, 0);
  pinL.rotation.z = Math.PI / 2;
  const pinR = new THREE.Mesh(pinGeo, materials.titaniumDark);
  pinR.position.set(0.46, 0, 0);
  pinR.rotation.z = Math.PI / 2;
  midRingGroup.add(pinL, pinR);
  group.add(midRingGroup);

  // Inner calibration collar ring + subtle smoked glass disc
  const innerRingGroup = new THREE.Group();
  const innerTorusGeo = new THREE.TorusGeometry(0.255, 0.028, 12, 40);
  const innerGlassGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.03, 28);
  geometries.push(innerTorusGeo, innerGlassGeo);

  innerRingGroup.add(new THREE.Mesh(innerTorusGeo, materials.titaniumDark));
  const innerDisc = new THREE.Mesh(innerGlassGeo, materials.smokedGlass);
  innerDisc.rotation.x = Math.PI / 2;
  innerDisc.renderOrder = 2;
  innerRingGroup.add(innerDisc);
  group.add(innerRingGroup);

  group.rotation.set(0.24, -0.32, 0.14);

  return {
    group,
    update(activation, focusEmphasis, elapsed, reducedMotion) {
      // Controlled calibration adjustments: rings move from misaligned offsets into precision balance
      const uncalibrated = 1 - activation;
      const microStep = reducedMotion ? 0 : Math.sin(elapsed * 0.75) * 0.05;

      outerRingGroup.rotation.set(
        0.52 + uncalibrated * 0.35,
        -0.25 + activation * 0.25,
        microStep * 0.5,
      );

      midRingGroup.rotation.set(
        -0.48 - uncalibrated * 0.4,
        0.72 - activation * 0.45 + microStep,
        0.24 * uncalibrated,
      );

      innerRingGroup.rotation.set(
        Math.PI / 2 + uncalibrated * 0.42,
        microStep * -1.1,
        activation * 0.35,
      );

      // Subtle axial vernier slide of the center datum ring
      centerDatumRing.position.y = Math.sin(activation * Math.PI) * 0.16 * (1 - activation) + microStep * 0.4;

      violetAccent.emissiveIntensity = 0.3 + activation * 1.0 + focusEmphasis * 0.55;
      blueAccent.emissiveIntensity = 0.35 + activation * 1.25 + focusEmphasis * 0.65;
    },
    dispose() {
      for (let i = 0; i < geometries.length; i++) {
        geometries[i].dispose();
      }
    },
  };
}
