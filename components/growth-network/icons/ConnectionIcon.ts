import * as THREE from 'three';
import { GROWTH_COLORS } from '../config/scene-settings';
import type { GrowthMaterialLibrary } from '../materials';
import type { NodeIconHandle } from './types';

const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();

interface SphereSpec {
  readonly radius: number;
  readonly target: readonly [number, number, number];
  readonly separatedOffset: readonly [number, number, number];
  readonly accent: 'violet' | 'blue';
}

/**
 * NODE 03 — CONNECTION
 * Three unequal spheres arranged asymmetrically across X, Y, and Z,
 * connected progressively by thin precision structural rods.
 */
export function createConnectionIcon(materials: GrowthMaterialLibrary): NodeIconHandle {
  const group = new THREE.Group();
  group.name = 'icon-connection';

  const violetAccent = materials.createEmissiveAccent(GROWTH_COLORS.violetHex, 0.45);
  const blueAccent = materials.createEmissiveAccent(GROWTH_COLORS.blueHex, 0.45);

  const sphereSpecs: readonly SphereSpec[] = [
    {
      radius: 0.21,
      target: [-0.36, 0.24, 0.22],
      separatedOffset: [-0.24, 0.18, 0.16],
      accent: 'violet',
    },
    {
      radius: 0.155,
      target: [0.42, 0.08, -0.26],
      separatedOffset: [0.26, 0.08, -0.22],
      accent: 'blue',
    },
    {
      radius: 0.125,
      target: [-0.04, -0.38, -0.14],
      separatedOffset: [0.06, -0.26, -0.14],
      accent: 'violet',
    },
  ];

  const geometries: THREE.BufferGeometry[] = [];
  const sphereHolders: THREE.Group[] = [];

  for (let i = 0; i < sphereSpecs.length; i++) {
    const spec = sphereSpecs[i];
    const holder = new THREE.Group();

    const bodyGeo = new THREE.SphereGeometry(spec.radius, 24, 20);
    const bandGeo = new THREE.TorusGeometry(spec.radius * 1.12, 0.014, 10, 36);
    const coreGeo = new THREE.SphereGeometry(spec.radius * 0.44, 16, 14);
    geometries.push(bodyGeo, bandGeo, coreGeo);

    const body = new THREE.Mesh(
      bodyGeo,
      i === 0 ? materials.titaniumDark : materials.gunmetalSatin,
    );
    holder.add(body);

    const band = new THREE.Mesh(
      bandGeo,
      spec.accent === 'violet' ? violetAccent : blueAccent,
    );
    band.rotation.set(0.65 + i * 0.5, 0.4 * i, 0.3);
    holder.add(band);

    // Subtle smoked glass cap on the largest primary sphere for material richness
    if (i === 0) {
      const capGeo = new THREE.SphereGeometry(spec.radius * 1.24, 20, 16);
      geometries.push(capGeo);
      const cap = new THREE.Mesh(capGeo, materials.smokedGlass);
      cap.renderOrder = 2;
      holder.add(cap);
    } else {
      const innerBeacon = new THREE.Mesh(
        coreGeo,
        spec.accent === 'violet' ? violetAccent : blueAccent,
      );
      innerBeacon.position.set(0, spec.radius * 0.72, 0);
      holder.add(innerBeacon);
    }

    holder.position.set(spec.target[0], spec.target[1], spec.target[2]);
    group.add(holder);
    sphereHolders.push(holder);
  }

  // Three thin structural rods connecting the 3 spheres (0-1, 1-2, 2-0)
  const pairs: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 2],
    [2, 0],
  ];

  const unitRodGeo = new THREE.CylinderGeometry(0.016, 0.016, 1, 10);
  const rodAccentGeo = new THREE.CylinderGeometry(0.008, 0.008, 1, 8);
  geometries.push(unitRodGeo, rodAccentGeo);

  const rodMeshes: THREE.Mesh[] = [];
  const rodCores: THREE.Mesh[] = [];

  for (let i = 0; i < pairs.length; i++) {
    const rod = new THREE.Mesh(unitRodGeo, materials.gunmetalSatin);
    const core = new THREE.Mesh(rodAccentGeo, i === 1 ? blueAccent : violetAccent);
    rod.add(core);
    group.add(rod);
    rodMeshes.push(rod);
    rodCores.push(core);
  }

  return {
    group,
    update(activation, focusEmphasis, elapsed, reducedMotion) {
      const spread = 1 - activation;
      const drift = reducedMotion ? 0 : Math.sin(elapsed * 0.95) * 0.02;

      for (let i = 0; i < sphereSpecs.length; i++) {
        const spec = sphereSpecs[i];
        const holder = sphereHolders[i];
        holder.position.set(
          spec.target[0] + spec.separatedOffset[0] * spread,
          spec.target[1] + spec.separatedOffset[1] * spread + (i === 1 ? -drift : drift),
          spec.target[2] + spec.separatedOffset[2] * spread,
        );
      }

      // Connecting rods emerge progressively as spheres settle into relation
      for (let i = 0; i < pairs.length; i++) {
        const [aIdx, bIdx] = pairs[i];
        const rod = rodMeshes[i];

        const rodReveal = THREE.MathUtils.clamp((activation - i * 0.16) / 0.56, 0, 1);
        if (rodReveal <= 0.01) {
          rod.visible = false;
          continue;
        }
        rod.visible = true;

        _vA.copy(sphereHolders[aIdx].position);
        _vB.copy(sphereHolders[bIdx].position);
        _dir.subVectors(_vB, _vA);
        const fullDist = _dir.length();
        const radiusA = sphereSpecs[aIdx].radius;
        const radiusB = sphereSpecs[bIdx].radius;
        const netLength = Math.max(0.02, fullDist - (radiusA + radiusB) * 0.72);

        _dir.normalize();
        const startOffset = radiusA * 0.72;
        const visibleLength = netLength * rodReveal;

        _mid
          .copy(_vA)
          .addScaledVector(_dir, startOffset + visibleLength * 0.5);

        rod.position.copy(_mid);
        _quat.setFromUnitVectors(_up, _dir);
        rod.quaternion.copy(_quat);
        rod.scale.set(1, visibleLength, 1);
      }

      violetAccent.emissiveIntensity = 0.35 + activation * 1.05 + focusEmphasis * 0.6;
      blueAccent.emissiveIntensity = 0.35 + activation * 1.15 + focusEmphasis * 0.65;
    },
    dispose() {
      for (let i = 0; i < geometries.length; i++) {
        geometries[i].dispose();
      }
    },
  };
}
