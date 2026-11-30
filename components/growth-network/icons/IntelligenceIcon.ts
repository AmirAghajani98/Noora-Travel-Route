import * as THREE from 'three';
import { GROWTH_COLORS } from '../config/scene-settings';
import type { GrowthMaterialLibrary } from '../materials';
import type { NodeIconHandle } from './types';

interface StarPoint {
  readonly pos: readonly [number, number, number];
  readonly radius: number;
  readonly layer: number;
  readonly accent: 'cyan' | 'violet';
}

/**
 * NODE 07 — INTELLIGENCE
 * A structured multi-layer 3D constellation of deliberate spheres and fine
 * structural lines that activates progressively into a cohesive geometric lattice.
 */
export function createIntelligenceIcon(materials: GrowthMaterialLibrary): NodeIconHandle {
  const group = new THREE.Group();
  group.name = 'icon-intelligence';

  const geometries: THREE.BufferGeometry[] = [];

  // 7 curated constellation points across 3 spatial depth layers (Y & Z)
  const stars: readonly StarPoint[] = [
    // Core apex & anchor
    { pos: [0.0, 0.04, 0.02], radius: 0.115, layer: 0, accent: 'cyan' },
    // Upper layer
    { pos: [-0.32, 0.42, 0.18], radius: 0.082, layer: 1, accent: 'violet' },
    { pos: [0.34, 0.36, -0.2], radius: 0.078, layer: 1, accent: 'cyan' },
    // Mid-depth perimeter layer
    { pos: [-0.46, -0.06, -0.24], radius: 0.072, layer: 2, accent: 'violet' },
    { pos: [0.46, -0.04, 0.24], radius: 0.08, layer: 2, accent: 'cyan' },
    // Lower stabilizing layer
    { pos: [-0.14, -0.44, 0.2], radius: 0.074, layer: 2, accent: 'violet' },
    { pos: [0.22, -0.38, -0.22], radius: 0.068, layer: 2, accent: 'cyan' },
  ];

  // Deliberate topological links (9 clean structural edges, never a chaotic web)
  const links: readonly (readonly [number, number])[] = [
    [0, 1],
    [0, 2],
    [0, 4],
    [0, 5],
    [1, 2],
    [1, 3],
    [2, 6],
    [3, 5],
    [4, 6],
  ];

  const starMeshes: THREE.Mesh[] = [];
  const starMats: THREE.MeshStandardMaterial[] = [];

  const unitSphereGeo = new THREE.SphereGeometry(1, 18, 16);
  const collarGeo = new THREE.TorusGeometry(0.165, 0.014, 10, 32);
  const shroudGeo = new THREE.IcosahedronGeometry(0.22, 0);
  geometries.push(unitSphereGeo, collarGeo, shroudGeo);

  // Subtle smoked-glass crystalline core envelope around central star
  const centralEnvelope = new THREE.Mesh(shroudGeo, materials.smokedGlass);
  centralEnvelope.position.set(0.0, 0.04, 0.02);
  centralEnvelope.renderOrder = 2;
  group.add(centralEnvelope);

  const centralCollar = new THREE.Mesh(collarGeo, materials.titaniumDark);
  centralCollar.position.set(0.0, 0.04, 0.02);
  centralCollar.rotation.set(0.8, 0.3, 0.1);
  group.add(centralCollar);

  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const mat = materials.createEmissiveAccent(
      s.accent === 'cyan' ? GROWTH_COLORS.cyanHex : GROWTH_COLORS.violetHex,
      0.28,
    );
    const mesh = new THREE.Mesh(unitSphereGeo, mat);
    mesh.position.set(s.pos[0], s.pos[1], s.pos[2]);
    mesh.scale.setScalar(s.radius);

    // Metallic seat ring around the larger points
    if (i > 0 && i <= 4) {
      const miniRing = new THREE.Mesh(collarGeo, materials.gunmetalSatin);
      miniRing.scale.setScalar(0.58);
      miniRing.rotation.set(i * 0.7, i * 0.5, 0);
      mesh.add(miniRing);
    }

    group.add(mesh);
    starMeshes.push(mesh);
    starMats.push(mat);
  }

  // Fine structural connecting lines (persistent BufferGeometry with progressive drawRange)
  const linePositions = new Float32Array(links.length * 2 * 3);
  for (let i = 0; i < links.length; i++) {
    const a = stars[links[i][0]].pos;
    const b = stars[links[i][1]].pos;
    const base = i * 6;
    linePositions[base] = a[0];
    linePositions[base + 1] = a[1];
    linePositions[base + 2] = a[2];
    linePositions[base + 3] = b[0];
    linePositions[base + 4] = b[1];
    linePositions[base + 5] = b[2];
  }

  const linesGeo = new THREE.BufferGeometry();
  linesGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  geometries.push(linesGeo);

  const linesMat = new THREE.LineBasicMaterial({
    color: GROWTH_COLORS.cyanHex,
    transparent: true,
    opacity: 0.55,
  });

  const constellationLines = new THREE.LineSegments(linesGeo, linesMat);
  group.add(constellationLines);

  // Subtle architectural outer halo arc framing the 3D constellation
  const frameArcGeo = new THREE.TorusGeometry(0.62, 0.012, 10, 48, Math.PI * 1.35);
  geometries.push(frameArcGeo);
  const frameArc = new THREE.Mesh(frameArcGeo, materials.titaniumDark);
  frameArc.rotation.set(0.45, -0.35, 0.6);
  group.add(frameArc);

  return {
    group,
    update(activation, focusEmphasis, elapsed, reducedMotion) {
      const spread = 1 - activation;
      const posAttr = linesGeo.attributes.position as THREE.BufferAttribute;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const mesh = starMeshes[i];

        // Progressive per-layer activation
        const pointAct = THREE.MathUtils.clamp((activation - s.layer * 0.16) / 0.58, 0, 1);
        const expandFactor = 1 + spread * 0.28;
        mesh.position.set(
          s.pos[0] * expandFactor,
          s.pos[1] * expandFactor,
          s.pos[2] * expandFactor,
        );
        mesh.scale.setScalar(s.radius * (0.72 + pointAct * 0.36 + focusEmphasis * 0.06));
        starMats[i].emissiveIntensity = 0.22 + pointAct * 1.45 + focusEmphasis * 0.7;
      }

      // Sync line endpoints to current star positions without reallocating buffers
      for (let i = 0; i < links.length; i++) {
        const pA = starMeshes[links[i][0]].position;
        const pB = starMeshes[links[i][1]].position;
        const vIdx = i * 2;
        posAttr.setXYZ(vIdx, pA.x, pA.y, pA.z);
        posAttr.setXYZ(vIdx + 1, pB.x, pB.y, pB.z);
      }
      posAttr.needsUpdate = true;

      // Progressive line emergence
      const visibleEdges = Math.round(links.length * THREE.MathUtils.clamp(activation * 1.15, 0.12, 1));
      linesGeo.setDrawRange(0, visibleEdges * 2);
      linesMat.opacity = 0.22 + activation * 0.62 + focusEmphasis * 0.16;

      centralEnvelope.rotation.y = reducedMotion ? 0 : elapsed * 0.22;
      centralCollar.rotation.z = reducedMotion ? 0.1 : 0.1 - elapsed * 0.18;
      frameArc.rotation.z = reducedMotion ? 0.6 : 0.6 + elapsed * 0.12;
    },
    dispose() {
      for (let i = 0; i < geometries.length; i++) {
        geometries[i].dispose();
      }
      linesMat.dispose();
    },
  };
}
