import * as THREE from 'three';
import {
  type ResponsiveScenePreset,
  smoothstep,
} from '@/components/growth-network/config/scene-settings';
import { CAMERA_KEYFRAMES, type JourneyCameraKeyframe } from './config/journey-stages';

export interface JourneyCameraHandle {
  readonly currentLookTarget: THREE.Vector3;
  readonly currentAccentHex: number;
  readonly currentFogDensity: number;
  snapToProgress(progress: number, preset: ResponsiveScenePreset): void;
  update(
    progress: number,
    delta: number,
    pointerX: number,
    pointerY: number,
    preset: ResponsiveScenePreset,
    reducedMotion: boolean,
    extraZPullback?: number,
  ): void;
}

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

/**
 * Scroll-driven 3D camera choreography along the NOORATEAM journey keyframes.
 * Guarantees deterministic primary camera placement for any scroll progress
 * in both forward and reverse directions, with silky exponential damping.
 */
export function createJourneyCamera(camera: THREE.PerspectiveCamera): JourneyCameraHandle {
  const currentLookTarget = new THREE.Vector3(0, 0.4, 8.0);
  let currentAccentHex = CAMERA_KEYFRAMES[0].accentHex;
  let currentFogDensity = CAMERA_KEYFRAMES[0].fogDensity;

  function sampleKeyframes(
    progress: number,
    preset: ResponsiveScenePreset,
    pointerX: number,
    pointerY: number,
    reducedMotion: boolean,
    extraZPullback = 0,
  ): { fov: number; accentHex: number; fogDensity: number } {
    let k0: JourneyCameraKeyframe = CAMERA_KEYFRAMES[0];
    let k1: JourneyCameraKeyframe = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];

    for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
      if (progress >= CAMERA_KEYFRAMES[i].progress && progress <= CAMERA_KEYFRAMES[i + 1].progress) {
        k0 = CAMERA_KEYFRAMES[i];
        k1 = CAMERA_KEYFRAMES[i + 1];
        break;
      }
    }

    const t = smoothstep(k0.progress, k1.progress, progress);

    // Responsive framing adaptations: pull slightly back and narrow lateral swing on portrait mobile
    const lateralScale = preset.tier === 'mobile' ? 0.56 : preset.tier === 'tablet' ? 0.8 : 1.0;
    const zPullback =
      (preset.tier === 'mobile' ? 3.2 : preset.tier === 'tablet' ? 1.5 : 0.0) + extraZPullback;
    const yLift = preset.tier === 'mobile' ? 0.45 : 0.0;

    const px = THREE.MathUtils.lerp(k0.position.x, k1.position.x, t) * lateralScale;
    const py = THREE.MathUtils.lerp(k0.position.y, k1.position.y, t) + yLift;
    const pz = THREE.MathUtils.lerp(k0.position.z, k1.position.z, t) + zPullback;

    const tx = THREE.MathUtils.lerp(k0.target.x, k1.target.x, t) * lateralScale;
    const ty = THREE.MathUtils.lerp(k0.target.y, k1.target.y, t) + yLift * 0.35;
    const tz = THREE.MathUtils.lerp(k0.target.z, k1.target.z, t);

    const parallaxScale = reducedMotion || preset.tier === 'mobile' ? 0 : 1;
    _desiredPos.set(
      px + pointerX * 0.45 * parallaxScale,
      py + pointerY * 0.25 * parallaxScale,
      pz,
    );
    _desiredTarget.set(tx, ty, tz);

    const fovOffset = THREE.MathUtils.lerp(k0.fovOffset, k1.fovOffset, t);
    const fogDensity = THREE.MathUtils.lerp(k0.fogDensity, k1.fogDensity, t);
    const accentHex = t < 0.5 ? k0.accentHex : k1.accentHex;

    return {
      fov: preset.fov + fovOffset,
      accentHex,
      fogDensity,
    };
  }

  return {
    get currentLookTarget() {
      return currentLookTarget;
    },
    get currentAccentHex() {
      return currentAccentHex;
    },
    get currentFogDensity() {
      return currentFogDensity;
    },
    snapToProgress(progress, preset) {
      const sample = sampleKeyframes(progress, preset, 0, 0, false, 0);
      camera.position.copy(_desiredPos);
      currentLookTarget.copy(_desiredTarget);
      camera.fov = sample.fov;
      camera.updateProjectionMatrix();
      camera.lookAt(currentLookTarget);
      currentAccentHex = sample.accentHex;
      currentFogDensity = sample.fogDensity;
    },
    update(progress, delta, pointerX, pointerY, preset, reducedMotion, extraZPullback = 0) {
      const sample = sampleKeyframes(
        progress,
        preset,
        pointerX,
        pointerY,
        reducedMotion,
        extraZPullback,
      );
      currentAccentHex = sample.accentHex;
      currentFogDensity = sample.fogDensity;

      const dt = Math.min(Math.max(delta, 0), 0.05);
      const lambda = reducedMotion ? 28 : 12.5;
      const alpha = dt === 0 ? 1 : 1 - Math.exp(-lambda * dt);

      camera.position.lerp(_desiredPos, alpha);
      currentLookTarget.lerp(_desiredTarget, alpha);
      camera.lookAt(currentLookTarget);

      if (Math.abs(camera.fov - sample.fov) > 0.02) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, sample.fov, alpha);
        camera.updateProjectionMatrix();
      }
    },
  };
}
