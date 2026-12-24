import * as THREE from 'three';
import {
  GROWTH_NODE_MAP,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import {
  type ResponsiveScenePreset,
  smootherstep,
  smoothstep,
} from '@/components/growth-network/config/scene-settings';
import type { GrowthMaterialLibrary } from '@/components/growth-network/materials';
import {
  ECOSYSTEM_CENTER,
  JOURNEY_LANDMARKS,
  type JourneyLandmarkConfig,
} from './config/journey-stages';
import { STAGE_IMAGE_MAP } from './stage-icons';

export interface JourneyLandmarksHandle {
  readonly group: THREE.Group;
  readonly hitProxies: THREE.Mesh[];
  readonly nodePositions: Map<GrowthNodeId, THREE.Vector3>;
  readonly markerAnchorPositions: Map<GrowthNodeId, THREE.Vector3>;
  update(
    progress: number,
    elapsed: number,
    activeNodeId: GrowthNodeId | null,
    hoveredNodeId: GrowthNodeId | null,
    preset: ResponsiveScenePreset,
    reducedMotion: boolean,
    lightBlend: number,
    delta?: number,
  ): boolean;
  dispose(): void;
}

const _darkSilverRing = new THREE.Color(0x94a3b8);
const _lightSlateRing = new THREE.Color(0x526074);

interface WaypointRuntime {
  readonly config: JourneyLandmarkConfig;
  readonly beaconRoot: THREE.Group;
  readonly padGroup: THREE.Group;
  readonly coreMesh: THREE.Mesh;
  readonly shellMesh: THREE.Mesh;
  readonly coreMat: THREE.MeshStandardMaterial;
  readonly shellMat: THREE.MeshPhysicalMaterial;
  readonly artworkSprite: THREE.Sprite;
  readonly artworkMat: THREE.SpriteMaterial;
  readonly outerOrbit: THREE.Mesh;
  readonly innerOrbit: THREE.Mesh;
  readonly outerOrbitMat: THREE.MeshBasicMaterial;
  readonly innerOrbitMat: THREE.MeshBasicMaterial;
  readonly focusHalo: THREE.Mesh;
  readonly focusHaloMat: THREE.MeshBasicMaterial;
  readonly tetherMesh: THREE.Mesh;
  readonly tetherMat: THREE.MeshBasicMaterial;
  readonly padRingMat: THREE.MeshBasicMaterial;
  readonly padInnerRingMat: THREE.MeshBasicMaterial;
  readonly hitProxy: THREE.Mesh;
  readonly currentPosition: THREE.Vector3;
  readonly markerAnchor: THREE.Vector3;
  artworkLoaded: boolean;
  smoothedFocus: number;
}

export function createJourneyLandmarks(
  materials: GrowthMaterialLibrary,
): JourneyLandmarksHandle {
  const group = new THREE.Group();
  group.name = 'journey-luminous-waypoints';

  const runtimes: WaypointRuntime[] = [];
  const hitProxies: THREE.Mesh[] = [];
  const nodePositions = new Map<GrowthNodeId, THREE.Vector3>();
  const markerAnchorPositions = new Map<GrowthNodeId, THREE.Vector3>();
  const loadedTextures: THREE.Texture[] = [];
  let isDisposed = false;
  let isLightBlendingActive = false;
  let lastThemeBlend = -1;

  const textureLoader = new THREE.TextureLoader();

  const padOuterDiscGeo = new THREE.CylinderGeometry(0.96, 1.12, 0.08, 48);
  const padGlassCapGeo = new THREE.CylinderGeometry(0.84, 0.84, 0.03, 48);
  const padOuterRingGeo = new THREE.TorusGeometry(1.02, 0.022, 12, 64);
  const padInnerRingGeo = new THREE.TorusGeometry(0.64, 0.012, 10, 48);

  const coreOrbGeo = new THREE.SphereGeometry(0.24, 32, 24);
  const glassShellGeo = new THREE.SphereGeometry(0.42, 32, 24);
  const outerOrbitGeo = new THREE.TorusGeometry(0.82, 0.014, 12, 64);
  const innerOrbitGeo = new THREE.TorusGeometry(0.66, 0.01, 10, 56);
  const focusHaloGeo = new THREE.TorusGeometry(1.06, 0.018, 12, 64);
  const tetherGeo = new THREE.CylinderGeometry(0.008, 0.022, 0.92, 12, 1, true);
  const hitGeo = new THREE.SphereGeometry(1.05, 14, 12);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  const sharedGeos: THREE.BufferGeometry[] = [
    padOuterDiscGeo,
    padGlassCapGeo,
    padOuterRingGeo,
    padInnerRingGeo,
    coreOrbGeo,
    glassShellGeo,
    outerOrbitGeo,
    innerOrbitGeo,
    focusHaloGeo,
    tetherGeo,
    hitGeo,
  ];

  for (let i = 0; i < JOURNEY_LANDMARKS.length; i++) {
    const cfg = JOURNEY_LANDMARKS[i];

    const padGroup = new THREE.Group();
    padGroup.position.set(cfg.journeyPosition.x, cfg.journeyPosition.y - 1.02, cfg.journeyPosition.z);

    const padDisc = new THREE.Mesh(padOuterDiscGeo, materials.titaniumDark);
    const padCap = new THREE.Mesh(padGlassCapGeo, materials.smokedGlass);
    padCap.position.y = 0.05;
    padCap.renderOrder = 2;

    const padRingMat = new THREE.MeshBasicMaterial({
      color: cfg.accentHex,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const padOuterRing = new THREE.Mesh(padOuterRingGeo, padRingMat);
    padOuterRing.rotation.x = Math.PI / 2;
    padOuterRing.position.y = 0.045;

    const padInnerRingMat = new THREE.MeshBasicMaterial({
      color: _darkSilverRing.clone(),
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const padInnerRing = new THREE.Mesh(padInnerRingGeo, padInnerRingMat);
    padInnerRing.rotation.x = Math.PI / 2;
    padInnerRing.position.y = 0.065;

    padGroup.add(padDisc, padCap, padOuterRing, padInnerRing);
    group.add(padGroup);

    const beaconRoot = new THREE.Group();
    beaconRoot.name = `journey-waypoint-${cfg.nodeId}`;

    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      emissive: cfg.accentHex,
      emissiveIntensity: 1.45,
      roughness: 0.16,
      metalness: 0.1,
    });
    const coreMesh = new THREE.Mesh(coreOrbGeo, coreMat);
    beaconRoot.add(coreMesh);

    const shellMat = new THREE.MeshPhysicalMaterial({
      color: cfg.accentHex,
      emissive: cfg.accentHex,
      emissiveIntensity: 0.22,
      roughness: 0.12,
      metalness: 0.08,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const shellMesh = new THREE.Mesh(glassShellGeo, shellMat);
    shellMesh.renderOrder = 3;
    beaconRoot.add(shellMesh);

    const artworkMat = new THREE.SpriteMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: true,
    });
    const artworkSprite = new THREE.Sprite(artworkMat);
    artworkSprite.scale.set(1.58, 1.58, 1);
    artworkSprite.position.set(0, 0.04, 0);
    artworkSprite.renderOrder = 6;
    artworkSprite.visible = false;
    beaconRoot.add(artworkSprite);

    const outerOrbitMat = new THREE.MeshBasicMaterial({
      color: cfg.accentHex,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const outerOrbit = new THREE.Mesh(outerOrbitGeo, outerOrbitMat);
    outerOrbit.rotation.set(Math.PI * 0.44, i * 0.6, 0);
    beaconRoot.add(outerOrbit);

    const innerOrbitMat = new THREE.MeshBasicMaterial({
      color: _darkSilverRing.clone(),
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const innerOrbit = new THREE.Mesh(innerOrbitGeo, innerOrbitMat);
    innerOrbit.rotation.set(-Math.PI * 0.38, -i * 0.45, 0);
    beaconRoot.add(innerOrbit);

    const focusHaloMat = new THREE.MeshBasicMaterial({
      color: cfg.accentHex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const focusHalo = new THREE.Mesh(focusHaloGeo, focusHaloMat);
    focusHalo.rotation.x = Math.PI * 0.46;
    beaconRoot.add(focusHalo);

    const tetherMat = new THREE.MeshBasicMaterial({
      color: cfg.accentHex,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const tetherMesh = new THREE.Mesh(tetherGeo, tetherMat);
    tetherMesh.position.y = 0.88;
    beaconRoot.add(tetherMesh);

    const hitProxy = new THREE.Mesh(hitGeo, hitMat);
    hitProxy.layers.set(1);
    hitProxy.userData = { nodeId: cfg.nodeId };
    beaconRoot.add(hitProxy);

    const currentPosition = new THREE.Vector3(
      cfg.journeyPosition.x,
      cfg.journeyPosition.y,
      cfg.journeyPosition.z,
    );
    const markerAnchor = new THREE.Vector3(
      cfg.journeyPosition.x,
      cfg.journeyPosition.y + 1.32,
      cfg.journeyPosition.z,
    );
    beaconRoot.position.copy(currentPosition);

    group.add(beaconRoot);
    hitProxies.push(hitProxy);
    nodePositions.set(cfg.nodeId, currentPosition);
    markerAnchorPositions.set(cfg.nodeId, markerAnchor);

    const runtime: WaypointRuntime = {
      config: cfg,
      beaconRoot,
      padGroup,
      coreMesh,
      shellMesh,
      coreMat,
      shellMat,
      artworkSprite,
      artworkMat,
      outerOrbit,
      innerOrbit,
      outerOrbitMat,
      innerOrbitMat,
      focusHalo,
      focusHaloMat,
      tetherMesh,
      tetherMat,
      padRingMat,
      padInnerRingMat,
      hitProxy,
      currentPosition,
      markerAnchor,
      artworkLoaded: false,
      smoothedFocus: 0,
    };
    runtimes.push(runtime);

    const imageUrl = STAGE_IMAGE_MAP[cfg.nodeId];
    if (imageUrl) {
      textureLoader.load(
        imageUrl,
        (texture) => {
          if (isDisposed) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.generateMipmaps = true;
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.needsUpdate = true;

          loadedTextures.push(texture);
          runtime.artworkMat.map = texture;
          runtime.artworkMat.needsUpdate = true;
          runtime.artworkSprite.visible = true;
          runtime.artworkLoaded = true;

          runtime.coreMesh.visible = false;
          runtime.shellMesh.visible = false;
        },
        undefined,
        () => {
          // Keep luminous orb fallback silently if texture fails to load
        },
      );
    }
  }

  return {
    group,
    hitProxies,
    nodePositions,
    markerAnchorPositions,
    update(
      progress,
      elapsed,
      activeNodeId,
      hoveredNodeId,
      preset,
      reducedMotion,
      lightBlend,
      delta = 1 / 60,
    ) {
      const convergeT = smootherstep(0.74, 0.885, progress);
      const ecosystemComplete = smoothstep(0.84, 0.95, progress);
      const dt = Math.min(Math.max(delta, 0), 0.05);
      const focusAlpha = dt === 0 ? 1 : 1 - Math.exp(-(reducedMotion ? 22 : 9.0) * dt);
      const spriteAlpha = dt === 0 ? 1 : 1 - Math.exp(-(reducedMotion ? 22 : 10.5) * dt);
      let anyAnimating = false;

      const wantLightBlending = lightBlend > 0.5;
      if (wantLightBlending !== isLightBlendingActive) {
        isLightBlendingActive = wantLightBlending;
        const nextBlending = wantLightBlending ? THREE.NormalBlending : THREE.AdditiveBlending;
        for (let i = 0; i < runtimes.length; i++) {
          const rt = runtimes[i];
          rt.padRingMat.blending = nextBlending;
          rt.padInnerRingMat.blending = nextBlending;
          rt.outerOrbitMat.blending = nextBlending;
          rt.innerOrbitMat.blending = nextBlending;
          rt.focusHaloMat.blending = nextBlending;
          rt.tetherMat.blending = nextBlending;
          rt.padRingMat.needsUpdate = true;
          rt.padInnerRingMat.needsUpdate = true;
          rt.outerOrbitMat.needsUpdate = true;
          rt.innerOrbitMat.needsUpdate = true;
          rt.focusHaloMat.needsUpdate = true;
          rt.tetherMat.needsUpdate = true;
        }
      }

      const themeDirty = Math.abs(lightBlend - lastThemeBlend) > 0.0004;
      if (themeDirty) {
        lastThemeBlend = lightBlend;
      }

      for (let i = 0; i < runtimes.length; i++) {
        const rt = runtimes[i];
        const cfg = rt.config;
        const nodeMeta = GROWTH_NODE_MAP[cfg.nodeId];

        const ecoX = ECOSYSTEM_CENTER.x + nodeMeta.targetPosition.x * preset.targetSpreadX;
        const ecoY = ECOSYSTEM_CENTER.y + nodeMeta.targetPosition.y * preset.targetSpreadY;
        const ecoZ = ECOSYSTEM_CENTER.z + nodeMeta.targetPosition.z * preset.targetSpreadZ;

        const lateralScale = preset.tier === 'mobile' ? 0.56 : preset.tier === 'tablet' ? 0.8 : 1.0;
        const jX = cfg.journeyPosition.x * lateralScale;
        const jY = cfg.journeyPosition.y;
        const jZ = cfg.journeyPosition.z;

        rt.padGroup.position.set(jX, jY - 1.02, jZ);

        const arcLift = Math.sin(convergeT * Math.PI) * (1.2 + (i % 3) * 0.35);

        const baseX = THREE.MathUtils.lerp(jX, ecoX, convergeT);
        const baseY = THREE.MathUtils.lerp(jY, ecoY, convergeT) + arcLift;
        const baseZ = THREE.MathUtils.lerp(jZ, ecoZ, convergeT);

        const f = nodeMeta.floating;
        const floatAmp = reducedMotion ? 0 : (1 - ecosystemComplete * 0.6) * 0.42;
        const floatX = Math.sin(elapsed * f.frequencyX + f.phase) * f.amplitudeX * floatAmp;
        const floatY = Math.cos(elapsed * f.frequencyY + f.phase * 1.15) * f.amplitudeY * floatAmp;
        const floatZ = Math.sin(elapsed * f.frequencyZ + f.phase * 0.85) * f.amplitudeZ * floatAmp;

        rt.currentPosition.set(baseX + floatX, baseY + floatY, baseZ + floatZ);
        rt.beaconRoot.position.copy(rt.currentPosition);

        const activation = smoothstep(cfg.approachStart, cfg.approachEnd, progress);
        const isActive = activeNodeId === cfg.nodeId;
        const isHovered = hoveredNodeId === cfg.nodeId;

        const targetFocus = isActive ? 1.0 : isHovered ? 0.72 : ecosystemComplete * 0.42;
        const focusDiff = targetFocus - rt.smoothedFocus;
        if (Math.abs(focusDiff) < 0.002) {
          rt.smoothedFocus = targetFocus;
        } else {
          rt.smoothedFocus += focusDiff * focusAlpha;
          anyAnimating = true;
        }

        const journeyPresence = THREE.MathUtils.lerp(1.08, 0.86, convergeT);
        const finalScale =
          preset.nodeScale * journeyPresence * (0.9 + activation * 0.1 + rt.smoothedFocus * 0.12);
        rt.beaconRoot.scale.setScalar(finalScale);

        if (rt.artworkLoaded) {
          const targetOpacity = 0.88 + rt.smoothedFocus * 0.12;
          const opDiff = targetOpacity - rt.artworkMat.opacity;
          if (Math.abs(opDiff) < 0.002) {
            rt.artworkMat.opacity = targetOpacity;
          } else {
            rt.artworkMat.opacity += opDiff * spriteAlpha;
            anyAnimating = true;
          }
          const spriteSize = THREE.MathUtils.lerp(1.62, 1.32, convergeT) * (1 + rt.smoothedFocus * 0.08);
          rt.artworkSprite.scale.set(spriteSize, spriteSize, 1);
        } else {
          rt.coreMat.emissiveIntensity = 1.15 + activation * 0.55 + rt.smoothedFocus * 0.95;
          rt.shellMat.opacity = 0.18 + rt.smoothedFocus * 0.18;
        }

        const anchorLift = THREE.MathUtils.lerp(1.36, 0.94, convergeT) * finalScale;
        rt.markerAnchor.set(
          rt.currentPosition.x,
          rt.currentPosition.y + anchorLift,
          rt.currentPosition.z,
        );

        if (!reducedMotion) {
          rt.outerOrbit.rotation.z = elapsed * (0.38 + rt.smoothedFocus * 0.3) + f.phase;
          rt.outerOrbit.rotation.x = Math.PI * 0.44 + Math.sin(elapsed * 0.45 + f.phase) * 0.14;
          rt.innerOrbit.rotation.z = -elapsed * (0.52 + rt.smoothedFocus * 0.35) - f.phase;
          rt.innerOrbit.rotation.y = elapsed * 0.25 + f.phase;
        }

        // Keep silver accent rings crisp on both obsidian dark and pearl light backgrounds
        if (themeDirty) {
          rt.innerOrbitMat.color.copy(_darkSilverRing).lerp(_lightSlateRing, lightBlend);
          rt.padInnerRingMat.color.copy(_darkSilverRing).lerp(_lightSlateRing, lightBlend);
        }

        rt.outerOrbitMat.opacity =
          (0.24 + activation * 0.2 + rt.smoothedFocus * 0.3) *
          THREE.MathUtils.lerp(1.0, 0.9, lightBlend);
        rt.innerOrbitMat.opacity =
          (0.14 + rt.smoothedFocus * 0.32) * THREE.MathUtils.lerp(1.0, 0.85, lightBlend);

        const tetherOpacity = (0.14 + rt.smoothedFocus * 0.28) * (1 - convergeT * 0.68);
        rt.tetherMat.opacity = tetherOpacity;
        rt.tetherMesh.visible = tetherOpacity > 0.02;

        rt.padRingMat.opacity = 0.18 + activation * 0.34 + (isActive ? 0.36 : 0);
        rt.padInnerRingMat.opacity = 0.12 + (isActive ? 0.32 : 0.08);

        const haloOpacity = rt.smoothedFocus * 0.48;
        rt.focusHalo.visible = haloOpacity > 0.015;
        if (rt.focusHalo.visible) {
          rt.focusHaloMat.opacity = haloOpacity;
          rt.focusHalo.scale.setScalar(0.95 + rt.smoothedFocus * 0.18);
          if (!reducedMotion) {
            rt.focusHalo.rotation.z = elapsed * 0.26 + f.phase;
          }
        }
      }

      return anyAnimating;
    },
    dispose() {
      isDisposed = true;
      for (let i = 0; i < runtimes.length; i++) {
        const rt = runtimes[i];
        rt.coreMat.dispose();
        rt.shellMat.dispose();
        rt.artworkMat.dispose();
        rt.outerOrbitMat.dispose();
        rt.innerOrbitMat.dispose();
        rt.focusHaloMat.dispose();
        rt.tetherMat.dispose();
        rt.padRingMat.dispose();
        rt.padInnerRingMat.dispose();
      }
      for (let i = 0; i < loadedTextures.length; i++) {
        loadedTextures[i].dispose();
      }
      for (let i = 0; i < sharedGeos.length; i++) {
        sharedGeos[i].dispose();
      }
      hitMat.dispose();
    },
  };
}
