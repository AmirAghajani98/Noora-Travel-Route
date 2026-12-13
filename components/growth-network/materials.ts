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

const DARK_OBSIDIAN = new THREE.Color(0x0d1324);
const LIGHT_OBSIDIAN = new THREE.Color(0xdbe3ee);

const DARK_GUNMETAL = new THREE.Color(0x263557);
const LIGHT_GUNMETAL = new THREE.Color(0x94a3b8);

const DARK_GLASS = new THREE.Color(GROWTH_COLORS.glassTintHex);
const LIGHT_GLASS = new THREE.Color(0xe2e8f0);

const DARK_RIM = new THREE.Color(0x3b4d78);
const LIGHT_RIM = new THREE.Color(0x64748b);
const DARK_RIM_EMISSIVE = new THREE.Color(0x162142);
const LIGHT_RIM_EMISSIVE = new THREE.Color(0xcbd5e1);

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
    smokedGlass.opacity = isSoftwareGl
      ? THREE.MathUtils.lerp(0.34, 0.52, lightBlend)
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
