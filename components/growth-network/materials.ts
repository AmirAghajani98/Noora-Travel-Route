import * as THREE from 'three';
import { GROWTH_COLORS } from './config/scene-settings';

export interface GrowthMaterialLibrary {
  /** Brushed dark titanium for primary sculptural framing */
  titaniumDark: THREE.MeshPhysicalMaterial;
  /** Matte anodized obsidian for secondary mechanical depth (roughness delta >= 0.25) */
  obsidianMatte: THREE.MeshStandardMaterial;
  /** Satin gunmetal alloy for collars, axes, and precision seats */
  gunmetalSatin: THREE.MeshPhysicalMaterial;
  /** Subtle smoked glass for optical shrouds and depth layers */
  smokedGlass: THREE.MeshPhysicalMaterial;
  /** Subtle resting accent line/collar material */
  ambientRim: THREE.MeshStandardMaterial;
  /** Helper to create a per-node controllable emissive material */
  createEmissiveAccent(hex: number, baseIntensity?: number): THREE.MeshStandardMaterial;
  /** Dispose all shared materials */
  dispose(): void;
}

export function createGrowthMaterialLibrary(isSoftwareGl: boolean): GrowthMaterialLibrary {
  const tracked: THREE.Material[] = [];

  const titaniumDark = new THREE.MeshPhysicalMaterial({
    color: GROWTH_COLORS.metalDarkHex,
    metalness: 0.9,
    roughness: 0.22,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.35,
  });

  const obsidianMatte = new THREE.MeshStandardMaterial({
    color: 0x0d1324,
    metalness: 0.45,
    roughness: 0.62,
    envMapIntensity: 0.85,
  });

  const gunmetalSatin = new THREE.MeshPhysicalMaterial({
    color: 0x263557,
    metalness: 0.86,
    roughness: 0.32,
    clearcoat: 0.2,
    clearcoatRoughness: 0.35,
    envMapIntensity: 1.25,
  });

  const smokedGlass = new THREE.MeshPhysicalMaterial({
    color: GROWTH_COLORS.glassTintHex,
    metalness: 0.08,
    roughness: 0.12,
    transmission: isSoftwareGl ? 0 : 0.72,
    ior: 1.48,
    thickness: 0.5,
    transparent: true,
    opacity: isSoftwareGl ? 0.34 : 0.62,
    depthWrite: false,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.15,
  });

  const ambientRim = new THREE.MeshStandardMaterial({
    color: 0x3b4d78,
    metalness: 0.72,
    roughness: 0.36,
    emissive: 0x162142,
    emissiveIntensity: 0.25,
  });

  tracked.push(titaniumDark, obsidianMatte, gunmetalSatin, smokedGlass, ambientRim);

  function createEmissiveAccent(
    hex: number,
    baseIntensity = 0.45,
  ): THREE.MeshStandardMaterial {
    const mat = new THREE.MeshStandardMaterial({
      color: hex,
      metalness: 0.25,
      roughness: 0.24,
      emissive: new THREE.Color(hex),
      emissiveIntensity: baseIntensity,
      toneMapped: true,
    });
    tracked.push(mat);
    return mat;
  }

  return {
    titaniumDark,
    obsidianMatte,
    gunmetalSatin,
    smokedGlass,
    ambientRim,
    createEmissiveAccent,
    dispose() {
      for (let i = 0; i < tracked.length; i++) {
        tracked[i].dispose();
      }
      tracked.length = 0;
    },
  };
}
