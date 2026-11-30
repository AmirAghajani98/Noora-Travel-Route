import * as THREE from 'three';
import type { ResponsiveScenePreset } from './config/scene-settings';
import { smoothstep } from './config/scene-settings';

interface CameraKeyframe {
  readonly progress: number;
  /** Offsets relative to responsive preset base */
  readonly offsetX: number;
  readonly offsetY: number;
  readonly offsetZ: number;
  readonly lookX: number;
  readonly lookY: number;
  readonly lookZ: number;
}

/**
 * Restrained, deliberate camera choreography.
 * Frames the initial distributed composition, subtly shifts focus toward active
 * stages without abrupt zooms or disorienting swings, and settles cleanly on the
 * complete seven-node ecosystem in Phase 6.
 */
const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // Phase 0 — Discovery (wide composed spatial overview)
  { progress: 0.0, offsetX: 0.0, offsetY: 0.4, offsetZ: 1.0, lookX: 0.0, lookY: 0.0, lookZ: 0.0 },
  // Phase 1 — Foundation (subtle lower-left gravity)
  { progress: 0.19, offsetX: -1.15, offsetY: -0.35, offsetZ: -0.55, lookX: -1.15, lookY: -0.45, lookZ: 0.1 },
  // Phase 2 — Presence & Connection (upper-left to upper-center arc)
  { progress: 0.36, offsetX: -0.65, offsetY: 0.95, offsetZ: -0.65, lookX: -0.75, lookY: 0.65, lookZ: 0.1 },
  // Phase 3 — Conversion (centered depth reveal toward foreground junction)
  { progress: 0.52, offsetX: 0.25, offsetY: 0.25, offsetZ: -0.95, lookX: 0.15, lookY: 0.05, lookZ: 0.35 },
  // Phase 4 — Optimization & Expansion (balanced lower-right progression)
  { progress: 0.71, offsetX: 0.95, offsetY: -0.45, offsetZ: -0.5, lookX: 0.65, lookY: -0.45, lookZ: 0.0 },
  // Phase 5 — Intelligence (upper-right crystalline elevation)
  { progress: 0.85, offsetX: 1.2, offsetY: 0.65, offsetZ: -0.45, lookX: 0.85, lookY: 0.35, lookZ: -0.1 },
  // Phase 6 — Integrated Ecosystem (poised, wide, symmetric architectural lock)
  { progress: 0.96, offsetX: 0.0, offsetY: 0.1, offsetZ: -0.2, lookX: 0.0, lookY: 0.05, lookZ: 0.0 },
  { progress: 1.0, offsetX: 0.0, offsetY: 0.1, offsetZ: -0.2, lookX: 0.0, lookY: 0.05, lookZ: 0.0 },
];

export interface CameraControllerHandle {
  update(
    progress: number,
    delta: number,
    pointerX: number,
    pointerY: number,
    preset: ResponsiveScenePreset,
    reducedMotion: boolean,
  ): void;
  snapToProgress(progress: number, preset: ResponsiveScenePreset): void;
}

export function createCameraController(camera: THREE.PerspectiveCamera): CameraControllerHandle {
  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  const currentLook = new THREE.Vector3(0, 0, 0);

  function computeTargets(
    progress: number,
    preset: ResponsiveScenePreset,
    pointerX: number,
    pointerY: number,
    reducedMotion: boolean,
  ): void {
    // Find enclosing keyframe segment
    let k0 = CAMERA_KEYFRAMES[0];
    let k1 = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];

    for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
      if (progress >= CAMERA_KEYFRAMES[i].progress && progress <= CAMERA_KEYFRAMES[i + 1].progress) {
        k0 = CAMERA_KEYFRAMES[i];
        k1 = CAMERA_KEYFRAMES[i + 1];
        break;
      }
    }

    const t = smoothstep(k0.progress, k1.progress, progress);

    const motionScale = reducedMotion ? 0.15 : preset.tier === 'mobile' ? 0.45 : 1.0;

    const baseZ = THREE.MathUtils.lerp(preset.cameraBaseZ, preset.cameraFinalZ, progress);
    const baseY = THREE.MathUtils.lerp(preset.cameraBaseY, preset.cameraFinalY, progress);

    const offX = THREE.MathUtils.lerp(k0.offsetX, k1.offsetX, t) * motionScale;
    const offY = THREE.MathUtils.lerp(k0.offsetY, k1.offsetY, t) * motionScale;
    const offZ = THREE.MathUtils.lerp(k0.offsetZ, k1.offsetZ, t) * motionScale;

    const parallaxX = reducedMotion || preset.tier === 'mobile' ? 0 : pointerX * 0.42;
    const parallaxY = reducedMotion || preset.tier === 'mobile' ? 0 : pointerY * 0.24;

    desiredPos.set(
      preset.cameraOffsetX + offX + parallaxX,
      baseY + preset.cameraOffsetY + offY + parallaxY,
      baseZ + offZ,
    );

    const lookX = THREE.MathUtils.lerp(k0.lookX, k1.lookX, t) * motionScale;
    const lookY = THREE.MathUtils.lerp(k0.lookY, k1.lookY, t) * motionScale;
    const lookZ = THREE.MathUtils.lerp(k0.lookZ, k1.lookZ, t) * motionScale;

    desiredLook.set(
      preset.cameraOffsetX + lookX,
      preset.cameraOffsetY * 0.35 + lookY,
      lookZ,
    );
  }

  return {
    snapToProgress(progress, preset) {
      computeTargets(progress, preset, 0, 0, false);
      camera.position.copy(desiredPos);
      currentLook.copy(desiredLook);
      camera.lookAt(currentLook);
    },
    update(progress, delta, pointerX, pointerY, preset, reducedMotion) {
      computeTargets(progress, preset, pointerX, pointerY, reducedMotion);

      const dt = Math.min(delta, 0.1);
      const lambda = reducedMotion ? 12 : 5.5;
      const alpha = 1 - Math.exp(-lambda * dt);

      camera.position.lerp(desiredPos, alpha);
      currentLook.lerp(desiredLook, alpha);
      camera.lookAt(currentLook);
    },
  };
}
