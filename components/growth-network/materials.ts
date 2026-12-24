import * as THREE from 'three';
import { GROWTH_COLORS } from './config/scene-settings';

export interface GrowthMaterialLibrary {
  /** Brushed dark titanium (dark mode) / brushed platinum-silver (light mode) */
  titaniumDark: THREE.MeshPhysicalMaterial;
  /** Matte anodized obsidian (dark mode) / architectural alabaster-slate (light mode) */
  obsidianMatte: THREE.MeshStandardMaterial;
  /** Satin gunmetal alloy (dark mode) / satin cool silver (light mode) */
  gunmetalSatin: THREE.MeshPhysicalMaterial;
  /** Subtle smoked glass (dark mode) / frosted architectural crystal (light mode) */
  smokedGlass: THREE.MeshPhysicalMaterial;
  /** Subtle resting accent line/collar material */
  ambientRim: THREE.MeshStandardMaterial;
  /** Helper to create a per-node controllable emissive material */
  createEmissiveAccent(hex: number, baseIntensity?: number): THREE.MeshStandardMaterial;
  /** Smoothly blends PBR surface finishes between dark (0) and light (1) themes */
  setThemeBlend(lightBlend: number): void;
  /** Dispose all shared materials */
  dispose(): void;
}

const DARK_TITANIUM = new THREE.Color(GROWTH_COLORS.metalDarkHex);
const LIGHT_TITANIUM = new THREE.Color(0xcbd5e1);

const DARK_OBSIDIAN = new THREE.Color(0x0b1120);
const LIGHT_OBSIDIAN = new THREE.Color(0xd6dfeb);

const DARK_GUNMETAL = new THREE.Color(0x1b2640);
const LIGHT_GUNMETAL = new THREE.Color(0x74849b);

const DARK_GLASS = new THREE.Color(GROWTH_COLORS.glassTintHex);
const LIGHT_GLASS = new THREE.Color(0xeef2f7);

const DARK_RIM = new THREE.Color(0x64748b);
const LIGHT_RIM = new THREE.Color(0x526074);
const DARK_RIM_EMISSIVE = new THREE.Color(0x131c31);
const LIGHT_RIM_EMISSIVE = new THREE.Color(0xd6dfeb);

export function createGrowthMaterialLibrary(
  isSoftwareGl: boolean,
  isLowPowerMobile = false,
): GrowthMaterialLibrary {
  const skipTransmissionPass = isSoftwareGl || isLowPowerMobile;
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
    color: 0x0b1120,
    metalness: 0.45,
    roughness: 0.62,
    envMapIntensity: 0.85,
  });

  const gunmetalSatin = new THREE.MeshPhysicalMaterial({
    color: 0x1b2640,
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
    transmission: skipTransmissionPass ? 0 : 0.72,
    ior: 1.48,
    thickness: 0.5,
    transparent: true,
    opacity: skipTransmissionPass ? 0.42 : 0.62,
    depthWrite: false,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    envMapIntensity: skipTransmissionPass ? 1.3 : 1.15,
  });

  const ambientRim = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.72,
    roughness: 0.36,
    emissive: 0x131c31,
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

  function setThemeBlend(lightBlend: number): void {
    titaniumDark.color.copy(DARK_TITANIUM).lerp(LIGHT_TITANIUM, lightBlend);
    titaniumDark.metalness = THREE.MathUtils.lerp(0.9, 0.52, lightBlend);
    titaniumDark.roughness = THREE.MathUtils.lerp(0.22, 0.26, lightBlend);
    titaniumDark.envMapIntensity = THREE.MathUtils.lerp(1.35, 1.05, lightBlend);

    obsidianMatte.color.copy(DARK_OBSIDIAN).lerp(LIGHT_OBSIDIAN, lightBlend);
    obsidianMatte.metalness = THREE.MathUtils.lerp(0.45, 0.18, lightBlend);
    obsidianMatte.roughness = THREE.MathUtils.lerp(0.62, 0.58, lightBlend);
    obsidianMatte.envMapIntensity = THREE.MathUtils.lerp(0.85, 0.72, lightBlend);

    gunmetalSatin.color.copy(DARK_GUNMETAL).lerp(LIGHT_GUNMETAL, lightBlend);
    gunmetalSatin.metalness = THREE.MathUtils.lerp(0.86, 0.45, lightBlend);

    smokedGlass.color.copy(DARK_GLASS).lerp(LIGHT_GLASS, lightBlend);
    smokedGlass.opacity = skipTransmissionPass
      ? THREE.MathUtils.lerp(0.42, 0.56, lightBlend)
      : THREE.MathUtils.lerp(0.62, 0.72, lightBlend);

    ambientRim.color.copy(DARK_RIM).lerp(LIGHT_RIM, lightBlend);
    ambientRim.emissive.copy(DARK_RIM_EMISSIVE).lerp(LIGHT_RIM_EMISSIVE, lightBlend);
    ambientRim.emissiveIntensity = THREE.MathUtils.lerp(0.25, 0.08, lightBlend);
  }

  return {
    titaniumDark,
    obsidianMatte,
    gunmetalSatin,
    smokedGlass,
    ambientRim,
    createEmissiveAccent,
    setThemeBlend,
    dispose() {
      for (let i = 0; i < tracked.length; i++) {
        tracked[i].dispose();
      }
      tracked.length = 0;
    },
  };
}
