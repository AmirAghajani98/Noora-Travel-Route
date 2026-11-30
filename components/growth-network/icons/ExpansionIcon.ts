import * as THREE from 'three';
import { GROWTH_COLORS } from '../config/scene-settings';
import type { GrowthMaterialLibrary } from '../materials';
import type { NodeIconHandle } from './types';

interface BranchSpec {
  readonly direction: THREE.Vector3;
  readonly length: number;
  readonly delay: number;
  readonly accent: 'blue' | 'violet';
}

const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();

/**
 * NODE 06 — EXPANSION
 * Three precision structural branches extending outward in divergent 3D
 * directions from a shared geometric origin, terminating in luminous endpoints.
 */
export function createExpansionIcon(materials: GrowthMaterialLibrary): NodeIconHandle {
  const group = new THREE.Group();
  group.name = 'icon-expansion';

  const blueAccent = materials.createEmissiveAccent(GROWTH_COLORS.blueHex, 0.4);
  const violetAccent = materials.createEmissiveAccent(GROWTH_COLORS.violetHex, 0.4);
  const endpointMats: THREE.MeshStandardMaterial[] = [
    materials.createEmissiveAccent(GROWTH_COLORS.blueHex, 0.3),
    materials.createEmissiveAccent(GROWTH_COLORS.violetHex, 0.3),
    materials.createEmissiveAccent(GROWTH_COLORS.blueHex, 0.3),
  ];

  const geometries: THREE.BufferGeometry[] = [];

  // Shared geometric origin assembly (faceted metallic hub + smoked glass shroud)
  const originCoreGeo = new THREE.OctahedronGeometry(0.18, 0);
  const originCollarGeo = new THREE.TorusGeometry(0.22, 0.022, 12, 32);
  const originShroudGeo = new THREE.OctahedronGeometry(0.25, 0);
  geometries.push(originCoreGeo, originCollarGeo, originShroudGeo);

  const originHub = new THREE.Group();
  originHub.position.set(-0.22, -0.18, -0.05);
  originHub.add(new THREE.Mesh(originCoreGeo, materials.titaniumDark));
  const originCollar = new THREE.Mesh(originCollarGeo, materials.obsidianMatte);
  originCollar.rotation.set(0.7, 0.4, 0.2);
  originHub.add(originCollar);
  const originShroud = new THREE.Mesh(originShroudGeo, materials.smokedGlass);
  originShroud.renderOrder = 2;
  originHub.add(originShroud);
  group.add(originHub);

  // Three distinct spatial directions radiating outward from the common origin
  const branchSpecs: readonly BranchSpec[] = [
    {
      direction: new THREE.Vector3(0.72, 0.62, 0.32).normalize(),
      length: 0.78,
      delay: 0.0,
      accent: 'blue',
    },
    {
      direction: new THREE.Vector3(0.84, -0.34, -0.42).normalize(),
      length: 0.72,
      delay: 0.16,
      accent: 'violet',
    },
    {
      direction: new THREE.Vector3(-0.34, 0.78, -0.52).normalize(),
      length: 0.68,
      delay: 0.3,
      accent: 'blue',
    },
  ];

  // Unit tapered branch strut along +Y from 0 to 1
  const strutGeo = new THREE.CylinderGeometry(0.02, 0.044, 1, 10);
  strutGeo.translate(0, 0.5, 0);
  const spineGeo = new THREE.CylinderGeometry(0.008, 0.012, 1, 8);
  spineGeo.translate(0, 0.5, 0);
  const endpointBodyGeo = new THREE.OctahedronGeometry(0.095, 1);
  const endpointRingGeo = new THREE.TorusGeometry(0.125, 0.014, 10, 28);
  const socketGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.06, 12);
  geometries.push(strutGeo, spineGeo, endpointBodyGeo, endpointRingGeo, socketGeo);

  interface BranchRuntime {
    readonly strut: THREE.Mesh;
    readonly endpoint: THREE.Group;
    readonly spec: BranchSpec;
    readonly endMat: THREE.MeshStandardMaterial;
  }

  const branches: BranchRuntime[] = [];

  for (let i = 0; i < branchSpecs.length; i++) {
    const spec = branchSpecs[i];
    const branchHolder = new THREE.Group();
    _quat.setFromUnitVectors(_up, spec.direction);
    branchHolder.quaternion.copy(_quat);

    const socket = new THREE.Mesh(socketGeo, materials.obsidianMatte);
    socket.position.y = 0.15;
    branchHolder.add(socket);

    const strut = new THREE.Mesh(strutGeo, materials.gunmetalSatin);
    const spine = new THREE.Mesh(
      spineGeo,
      spec.accent === 'blue' ? blueAccent : violetAccent,
    );
    strut.add(spine);
    branchHolder.add(strut);

    const endpoint = new THREE.Group();
    const endBody = new THREE.Mesh(endpointBodyGeo, endpointMats[i]);
    const endRing = new THREE.Mesh(endpointRingGeo, materials.titaniumDark);
    endRing.rotation.x = Math.PI / 2;
    endpoint.add(endBody, endRing);
    branchHolder.add(endpoint);

    originHub.add(branchHolder);
    branches.push({
      strut,
      endpoint,
      spec,
      endMat: endpointMats[i],
    });
  }

  return {
    group,
    update(activation, focusEmphasis, elapsed, reducedMotion) {
      const gentle = reducedMotion ? 0 : Math.sin(elapsed * 0.8) * 0.025;
      originCollar.rotation.z = reducedMotion ? 0.2 : 0.2 + elapsed * 0.25;

      for (let i = 0; i < branches.length; i++) {
        const b = branches[i];
        const localProgress = THREE.MathUtils.clamp(
          (activation - b.spec.delay) / (1 - b.spec.delay * 0.85),
          0,
          1,
        );
        const currentLen = b.spec.length * (0.28 + localProgress * 0.72) + gentle * localProgress;

        b.strut.scale.set(1, currentLen, 1);
        b.endpoint.position.y = currentLen;
        b.endpoint.scale.setScalar(0.65 + localProgress * 0.42 + focusEmphasis * 0.08);
        b.endpoint.rotation.y = reducedMotion ? 0 : elapsed * 0.45 + i;

        const endpointLit = THREE.MathUtils.clamp((localProgress - 0.45) / 0.55, 0, 1);
        b.endMat.emissiveIntensity = 0.25 + endpointLit * 1.4 + focusEmphasis * 0.65;
      }

      blueAccent.emissiveIntensity = 0.35 + activation * 0.95 + focusEmphasis * 0.5;
      violetAccent.emissiveIntensity = 0.3 + activation * 0.9 + focusEmphasis * 0.5;
    },
    dispose() {
      for (let i = 0; i < geometries.length; i++) {
        geometries[i].dispose();
      }
    },
  };
}
