import * as THREE from 'three';
import { GROWTH_COLORS } from '../config/scene-settings';
import type { GrowthMaterialLibrary } from '../materials';
import type { NodeIconHandle } from './types';

interface RodSpec {
  readonly targetPos: readonly [number, number, number];
  readonly explodeDir: readonly [number, number, number];
  readonly rotation: readonly [number, number, number];
  readonly length: number;
  readonly hasAccentStrip: boolean;
}

/**
 * NODE 01 — FOUNDATION
 * An incomplete geometric cube constructed from separate, precision-engineered
 * structural rods with open corners and intentionally missing segments.
 */
export function createFoundationIcon(materials: GrowthMaterialLibrary): NodeIconHandle {
  const group = new THREE.Group();
  group.name = 'icon-foundation';

  const half = 0.44;
  const fullLen = 0.72;
  const partialLen = 0.46;

  // 9 structural rods of a 12-edge cube (3 edges intentionally omitted + open corners)
  const rodSpecs: readonly RodSpec[] = [
    // Bottom face (3 of 4 rods, leaving front-right corner open)
    { targetPos: [0, -half, half], explodeDir: [0, -0.32, 0.28], rotation: [0, 0, Math.PI / 2], length: fullLen, hasAccentStrip: true },
    { targetPos: [-half, -half, 0], explodeDir: [-0.34, -0.26, 0], rotation: [Math.PI / 2, 0, 0], length: fullLen, hasAccentStrip: false },
    { targetPos: [0, -half, -half], explodeDir: [0, -0.28, -0.32], rotation: [0, 0, Math.PI / 2], length: fullLen, hasAccentStrip: false },

    // Vertical pillars (3 of 4 pillars)
    { targetPos: [-half, 0, half], explodeDir: [-0.3, 0.08, 0.3], rotation: [0, 0, 0], length: fullLen, hasAccentStrip: true },
    { targetPos: [-half, 0, -half], explodeDir: [-0.32, -0.05, -0.3], rotation: [0, 0, 0], length: fullLen, hasAccentStrip: false },
    { targetPos: [half, -0.1, -half], explodeDir: [0.34, -0.18, -0.32], rotation: [0, 0, 0], length: partialLen, hasAccentStrip: true },

    // Top face (3 rods — one partial to communicate active assembly)
    { targetPos: [-half, half, 0], explodeDir: [-0.32, 0.32, 0], rotation: [Math.PI / 2, 0, 0], length: fullLen, hasAccentStrip: false },
    { targetPos: [-0.1, half, half], explodeDir: [-0.14, 0.36, 0.32], rotation: [0, 0, Math.PI / 2], length: partialLen, hasAccentStrip: true },
    { targetPos: [0, half, -half], explodeDir: [0.06, 0.34, -0.32], rotation: [0, 0, Math.PI / 2], length: fullLen, hasAccentStrip: false },
  ];

  const violetAccentMat = materials.createEmissiveAccent(GROWTH_COLORS.violetHex, 0.45);
  const fullRodGeo = new THREE.BoxGeometry(0.082, fullLen, 0.082);
  const partialRodGeo = new THREE.BoxGeometry(0.082, partialLen, 0.082);
  const stripFullGeo = new THREE.BoxGeometry(0.024, fullLen * 0.72, 0.092);
  const stripPartialGeo = new THREE.BoxGeometry(0.024, partialLen * 0.68, 0.092);
  const collarGeo = new THREE.BoxGeometry(0.115, 0.055, 0.115);
  const corePlateGeo = new THREE.BoxGeometry(0.36, 0.038, 0.36);

  const geometries: THREE.BufferGeometry[] = [
    fullRodGeo,
    partialRodGeo,
    stripFullGeo,
    stripPartialGeo,
    collarGeo,
    corePlateGeo,
  ];

  // Inner architectural base datum (smoked glass + obsidian datum)
  const baseDatum = new THREE.Mesh(corePlateGeo, materials.obsidianMatte);
  baseDatum.position.set(-0.08, -half + 0.06, -0.06);
  group.add(baseDatum);

  const glassCubeGeo = new THREE.BoxGeometry(0.46, 0.46, 0.46);
  geometries.push(glassCubeGeo);
  const innerGlass = new THREE.Mesh(glassCubeGeo, materials.smokedGlass);
  innerGlass.position.set(-0.06, -0.04, -0.04);
  innerGlass.renderOrder = 2;
  group.add(innerGlass);

  const rodGroups: THREE.Group[] = [];

  for (let i = 0; i < rodSpecs.length; i++) {
    const spec = rodSpecs[i];
    const holder = new THREE.Group();
    const isFull = spec.length === fullLen;

    const rodMesh = new THREE.Mesh(
      isFull ? fullRodGeo : partialRodGeo,
      i % 2 === 0 ? materials.titaniumDark : materials.gunmetalSatin,
    );
    holder.add(rodMesh);

    // End precision collars
    const endOffset = spec.length * 0.44;
    const collarA = new THREE.Mesh(collarGeo, materials.obsidianMatte);
    collarA.position.y = endOffset;
    holder.add(collarA);

    const collarB = new THREE.Mesh(collarGeo, materials.obsidianMatte);
    collarB.position.y = -endOffset;
    holder.add(collarB);

    if (spec.hasAccentStrip) {
      const strip = new THREE.Mesh(
        isFull ? stripFullGeo : stripPartialGeo,
        violetAccentMat,
      );
      holder.add(strip);
    }

    holder.rotation.set(spec.rotation[0], spec.rotation[1], spec.rotation[2]);
    holder.position.set(spec.targetPos[0], spec.targetPos[1], spec.targetPos[2]);
    group.add(holder);
    rodGroups.push(holder);
  }

  // Slight sculptural isometric angle
  group.rotation.set(0.32, -0.54, 0.08);

  return {
    group,
    update(activation, focusEmphasis, elapsed, reducedMotion) {
      // As activation approaches 1, separated structural rods align into the cubic frame
      const separation = 1 - activation;
      const microBreath = reducedMotion ? 0 : Math.sin(elapsed * 0.9) * 0.015 * (1 - activation * 0.6);

      for (let i = 0; i < rodSpecs.length; i++) {
        const spec = rodSpecs[i];
        const holder = rodGroups[i];
        const factor = separation * 0.78 + microBreath;

        holder.position.set(
          spec.targetPos[0] + spec.explodeDir[0] * factor,
          spec.targetPos[1] + spec.explodeDir[1] * factor,
          spec.targetPos[2] + spec.explodeDir[2] * factor,
        );
      }

      innerGlass.scale.setScalar(0.76 + activation * 0.24);
      baseDatum.scale.setScalar(0.8 + activation * 0.2);

      // Restrained violet edge illumination ramps cleanly with stage activation
      violetAccentMat.emissiveIntensity = 0.35 + activation * 1.15 + focusEmphasis * 0.65;
    },
    dispose() {
      for (let i = 0; i < geometries.length; i++) {
        geometries[i].dispose();
      }
    },
  };
}
