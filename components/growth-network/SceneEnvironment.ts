import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GROWTH_COLORS, type ResponsiveScenePreset } from './config/scene-settings';

export interface SceneEnvironmentHandle {
  readonly activePointLight: THREE.PointLight;
  update(
    elapsed: number,
    progress: number,
    focusTarget: THREE.Vector3,
    accentHex: number,
    reducedMotion: boolean,
  ): void;
  updatePreset(preset: ResponsiveScenePreset): void;
  dispose(): void;
}

const _targetColor = new THREE.Color();

function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, 'rgba(241, 245, 249, 0.95)');
    grad.addColorStop(0.35, 'rgba(107, 142, 255, 0.45)');
    grad.addColorStop(1, 'rgba(11, 17, 32, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Configures the dark atmospheric backdrop, studio RoomEnvironment reflection map,
 * disciplined 3-point + focus lighting rig, and sparse ambient spatial particles.
 */
export function createSceneEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  preset: ResponsiveScenePreset,
): SceneEnvironmentHandle {
  // Deep atmospheric space + horizon-matched exponential fog
  scene.background = new THREE.Color(GROWTH_COLORS.bgHex);
  scene.fog = new THREE.FogExp2(GROWTH_COLORS.bgHex, 0.028);

  // Studio environment reflections for crisp metallic bevel reads on every device
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRenderTarget.texture;
  scene.environmentIntensity = 0.62;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Lighting rig: cool atmospheric hemisphere + calibrated key + subtle violet/blue rim lights
  const hemiLight = new THREE.HemisphereLight(0x64748b, 0x0b1120, 0.72);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xf1f5f9, 1.85);
  keyLight.position.set(6.5, 8.2, 9.0);
  scene.add(keyLight);

  const violetRimLight = new THREE.DirectionalLight(GROWTH_COLORS.violetHex, 1.05);
  violetRimLight.position.set(-9.0, 4.0, -6.5);
  scene.add(violetRimLight);

  const blueCounterLight = new THREE.DirectionalLight(GROWTH_COLORS.blueHex, 0.78);
  blueCounterLight.position.set(8.5, -5.5, -4.5);
  scene.add(blueCounterLight);

  // Dynamic focus light that selectively illuminates the active node without washing out the scene
  const activePointLight = new THREE.PointLight(GROWTH_COLORS.violetHex, 2.2, 8.5, 1.8);
  activePointLight.position.set(0, 0.6, 3.2);
  scene.add(activePointLight);

  // Subtle architectural background spatial horizon grid plane (very low contrast depth reference)
  const backdropRingGeo = new THREE.TorusGeometry(6.8, 0.008, 8, 96);
  const backdropRingMat = new THREE.MeshBasicMaterial({
    color: GROWTH_COLORS.atmosphereHex,
    transparent: true,
    opacity: 0.34,
  });
  const backdropRing = new THREE.Mesh(backdropRingGeo, backdropRingMat);
  backdropRing.position.set(0, -0.2, -3.4);
  backdropRing.rotation.set(0.18, -0.08, 0);
  scene.add(backdropRing);

  // Sparse deterministic ambient particles (max 110 points, never chaotic or dense)
  const maxParticles = 110;
  const particlePositions = new Float32Array(maxParticles * 3);
  const particleColors = new Float32Array(maxParticles * 3);
  const cViolet = new THREE.Color(GROWTH_COLORS.violetHex);
  const cBlue = new THREE.Color(GROWTH_COLORS.blueHex);
  const cCool = new THREE.Color(0x94a3b8);

  // Deterministic pseudo-random distribution (seeded LCG)
  let seed = 42197;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < maxParticles; i++) {
    const r = 4.6 + nextRand() * 9.5;
    const theta = nextRand() * Math.PI * 2;
    const phi = (nextRand() - 0.5) * Math.PI * 0.78;
    particlePositions[i * 3] = Math.cos(theta) * Math.cos(phi) * r * 1.25;
    particlePositions[i * 3 + 1] = Math.sin(phi) * r * 0.72;
    particlePositions[i * 3 + 2] = -3.8 + (nextRand() - 0.5) * 9.0;

    const palettePick = nextRand();
    const chosen = palettePick < 0.34 ? cViolet : palettePick < 0.7 ? cBlue : cCool;
    particleColors[i * 3] = chosen.r;
    particleColors[i * 3 + 1] = chosen.g;
    particleColors[i * 3 + 2] = chosen.b;
  }

  const particlesGeo = new THREE.BufferGeometry();
  particlesGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particlesGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
  particlesGeo.setDrawRange(0, Math.min(preset.particleCount, maxParticles));

  const particleTexture = createSoftParticleTexture();
  const particlesMat = new THREE.PointsMaterial({
    size: 0.14,
    map: particleTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(particlesGeo, particlesMat);
  scene.add(particles);

  return {
    activePointLight,
    update(elapsed, progress, focusTarget, accentHex, reducedMotion) {
      // Smoothly move selective focus light toward the active node
      activePointLight.position.x += (focusTarget.x - activePointLight.position.x) * 0.08;
      activePointLight.position.y += (focusTarget.y + 0.45 - activePointLight.position.y) * 0.08;
      activePointLight.position.z += (focusTarget.z + 2.1 - activePointLight.position.z) * 0.08;

      _targetColor.setHex(accentHex);
      activePointLight.color.lerp(_targetColor, 0.08);
      activePointLight.intensity = 1.9 + progress * 0.9;

      // Subtle atmospheric poise in the final ecosystem
      scene.environmentIntensity = 0.56 + progress * 0.18;
      backdropRingMat.opacity = 0.18 + progress * 0.28;

      if (!reducedMotion) {
        particles.rotation.y = elapsed * 0.012;
        particles.rotation.x = Math.sin(elapsed * 0.05) * 0.02;
        backdropRing.rotation.z = elapsed * 0.015;
      }
    },
    updatePreset(nextPreset) {
      particlesGeo.setDrawRange(0, Math.min(nextPreset.particleCount, maxParticles));
    },
    dispose() {
      scene.remove(
        hemiLight,
        keyLight,
        violetRimLight,
        blueCounterLight,
        activePointLight,
        backdropRing,
        particles,
      );
      backdropRingGeo.dispose();
      backdropRingMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      particleTexture.dispose();
      envRenderTarget.dispose();
      scene.environment = null;
    },
  };
}
