import * as THREE from 'three';
import type { GrowthNodeConfig, GrowthNodeId } from './config/growth-nodes';
import {
  GROWTH_COLORS,
  NODE_BRAND_HEX,
  type ResponsiveScenePreset,
  smootherstep,
  smoothstep,
} from './config/scene-settings';
import { createNodeIcon, type NodeIconHandle } from './icons';
import type { GrowthMaterialLibrary } from './materials';

export interface GrowthNodeRuntime {
  readonly id: GrowthNodeId;
  readonly config: GrowthNodeConfig;
  readonly root: THREE.Group;
  readonly hitProxy: THREE.Mesh;
  readonly currentPosition: THREE.Vector3;
  update(
    progress: number,
    elapsed: number,
    isActive: boolean,
    isHovered: boolean,
    preset: ResponsiveScenePreset,
    reducedMotion: boolean,
  ): void;
  dispose(): void;
}

function accentToHex(accent: GrowthNodeConfig['accent']): number {
  switch (accent) {
    case 'cyan':
      return GROWTH_COLORS.cyanHex;
    case 'spark':
      return GROWTH_COLORS.sparkHex;
    case 'violet':
      return GROWTH_COLORS.violetHex;
    default:
      return GROWTH_COLORS.blueHex;
  }
}

/**
 * Encapsulates a single primary NOORATEAM business-growth node:
 * - Its bespoke 3D geometric sculpture
 * - Subtle outer focus precision ring (no heavy neon aura)
 * - Invisible proxy sphere for fast layer-isolated raycasting
 * - Deterministic interpolation between initial and target 3D positions
 * - Bounded time-based floating motion completely decoupled from scroll progress
 */
export function createGrowthNode(
  config: GrowthNodeConfig,
  materials: GrowthMaterialLibrary,
  sharedHitGeo: THREE.SphereGeometry,
  sharedHitMat: THREE.MeshBasicMaterial,
  sharedHaloGeo: THREE.TorusGeometry,
): GrowthNodeRuntime {
  const root = new THREE.Group();
  root.name = `growth-node-${config.id}`;

  const iconHandle: NodeIconHandle = createNodeIcon(config.id, materials);
  root.add(iconHandle.group);

  // Restrained precision orbital halo that illuminates softly when a node is active or hovered
  const haloMat = new THREE.MeshBasicMaterial({
    color: NODE_BRAND_HEX[config.id] ?? accentToHex(config.accent),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haloMesh = new THREE.Mesh(sharedHaloGeo, haloMat);
  haloMesh.rotation.x = Math.PI * 0.44;
  root.add(haloMesh);

  // Invisible raycasting hit proxy on layer 1 for efficient pointer inspection
  const hitProxy = new THREE.Mesh(sharedHitGeo, sharedHitMat);
  hitProxy.layers.set(1);
  hitProxy.userData = { nodeId: config.id };
  root.add(hitProxy);

  const currentPosition = new THREE.Vector3(
    config.initialPosition.x,
    config.initialPosition.y,
    config.initialPosition.z,
  );

  let smoothedFocus = 0;

  return {
    id: config.id,
    config,
    root,
    hitProxy,
    currentPosition,
    update(progress, elapsed, isActive, isHovered, preset, reducedMotion) {
      // 1. Deterministic position interpolation from initial -> target
      const moveT = smootherstep(config.moveStart, config.moveEnd, progress);

      const initX = config.initialPosition.x * preset.initialSpreadX;
      const initY = config.initialPosition.y * preset.initialSpreadY;
      const initZ = config.initialPosition.z * preset.initialSpreadZ;

      const targX = config.targetPosition.x * preset.targetSpreadX;
      const targY = config.targetPosition.y * preset.targetSpreadY;
      const targZ = config.targetPosition.z * preset.targetSpreadZ;

      const baseX = THREE.MathUtils.lerp(initX, targX, moveT);
      const baseY = THREE.MathUtils.lerp(initY, targY, moveT);
      const baseZ = THREE.MathUtils.lerp(initZ, targZ, moveT);

      // 2. Bounded time-based floating motion (attenuates cleanly as network locks in Phase 6)
      const settleDamp = 1 - smoothstep(0.84, 0.98, progress) * 0.78;
      const floatScale = reducedMotion ? 0 : settleDamp * (preset.tier === 'mobile' ? 0.65 : 1.0);
      const f = config.floating;

      const floatX = Math.sin(elapsed * f.frequencyX + f.phase) * f.amplitudeX * floatScale;
      const floatY = Math.cos(elapsed * f.frequencyY + f.phase * 1.3) * f.amplitudeY * floatScale;
      const floatZ = Math.sin(elapsed * f.frequencyZ + f.phase * 0.7) * f.amplitudeZ * floatScale;

      currentPosition.set(baseX + floatX, baseY + floatY, baseZ + floatZ);
      root.position.copy(currentPosition);

      // 3. Geometric activation progress [0..1]
      const activation = smoothstep(config.activationStart, config.activationEnd, progress);
      const ecosystemComplete = smoothstep(0.91, 0.99, progress);

      const targetFocus = isActive ? 1.0 : isHovered ? 0.65 : ecosystemComplete * 0.35;
      smoothedFocus += (targetFocus - smoothedFocus) * (reducedMotion ? 0.45 : 0.12);

      // Subtle, composed scale emphasis (never cartoonishly bloated)
      const emphasisScale = preset.nodeScale * (0.94 + activation * 0.08 + smoothedFocus * 0.1);
      root.scale.setScalar(emphasisScale);

      // Gentle sculptural drift rotation on the container, decoupled from scroll
      if (!reducedMotion) {
        root.rotation.y = Math.sin(elapsed * f.rotationSpeedY + f.phase) * 0.24;
        root.rotation.x = Math.cos(elapsed * f.rotationSpeedY * 0.8 + f.phase) * f.tiltAmplitude;
      } else {
        root.rotation.set(0, 0, 0);
      }

      // Update bespoke 3D icon geometry assembly
      iconHandle.update(activation, smoothedFocus, elapsed, reducedMotion);

      // Precision focus ring
      const haloVisibleOpacity = smoothedFocus * 0.42;
      haloMesh.visible = haloVisibleOpacity > 0.015;
      if (haloMesh.visible) {
        haloMat.opacity = haloVisibleOpacity;
        haloMesh.scale.setScalar(0.94 + smoothedFocus * 0.14);
        if (!reducedMotion) {
          haloMesh.rotation.z = elapsed * 0.22 + f.phase;
        }
      }
    },
    dispose() {
      iconHandle.dispose();
      haloMat.dispose();
    },
  };
}
