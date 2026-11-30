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
import { createNodeIcon, type NodeIconHandle } from '@/components/growth-network/icons';
import type { GrowthMaterialLibrary } from '@/components/growth-network/materials';
import {
  ECOSYSTEM_CENTER,
  JOURNEY_LANDMARKS,
  type JourneyLandmarkConfig,
} from './config/journey-stages';

export interface JourneyLandmarksHandle {
  readonly group: THREE.Group;
  readonly hitProxies: THREE.Mesh[];
  readonly nodePositions: Map<GrowthNodeId, THREE.Vector3>;
  update(
    progress: number,
    elapsed: number,
    activeNodeId: GrowthNodeId | null,
    hoveredNodeId: GrowthNodeId | null,
    preset: ResponsiveScenePreset,
    reducedMotion: boolean,
  ): void;
  dispose(): void;
}

interface LandmarkRuntime {
  readonly config: JourneyLandmarkConfig;
  readonly sculptureRoot: THREE.Group;
  readonly icon: NodeIconHandle;
  readonly focusHalo: THREE.Mesh;
  readonly focusHaloMat: THREE.MeshBasicMaterial;
  readonly plinthRingMat: THREE.MeshBasicMaterial;
  readonly plinthGroup: THREE.Group;
  readonly hitProxy: THREE.Mesh;
  readonly currentPosition: THREE.Vector3;
  smoothedFocus: number;
}

/**
 * Manages the seven primary NOORATEAM business-growth sculptural landmarks.
 * During Sections 03–09 each sculpture sits poised above its dedicated architectural
 * terrace along the curved journey route. During Section 10 (progress 0.74 -> 0.89),
 * all seven sculptures smoothly lift and converge into the unified Integrated Ecosystem
 * lattice at ECOSYSTEM_CENTER with deterministic reverse-scroll symmetry.
 */
export function createJourneyLandmarks(
  materials: GrowthMaterialLibrary,
): JourneyLandmarksHandle {
  const group = new THREE.Group();
  group.name = 'journey-landmarks-root';

  const runtimes: LandmarkRuntime[] = [];
  const hitProxies: THREE.Mesh[] = [];
  const nodePositions = new Map<GrowthNodeId, THREE.Vector3>();

  // Shared geometries across all 7 architectural landmark plinths and proxies
  const plinthBaseGeo = new THREE.CylinderGeometry(1.05, 1.28, 0.16, 32);
  const plinthCollarGeo = new THREE.TorusGeometry(1.14, 0.022, 10, 48);
  const plinthStemGeo = new THREE.CylinderGeometry(0.18, 0.34, 1.35, 16);
  const plinthGlassGeo = new THREE.CylinderGeometry(0.92, 0.92, 0.04, 32);
  const focusHaloGeo = new THREE.TorusGeometry(0.95, 0.013, 10, 56);
  const hitGeo = new THREE.SphereGeometry(1.05, 12, 10);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  const sharedGeos: THREE.BufferGeometry[] = [
    plinthBaseGeo,
    plinthCollarGeo,
    plinthStemGeo,
    plinthGlassGeo,
    focusHaloGeo,
    hitGeo,
  ];

  for (let i = 0; i < JOURNEY_LANDMARKS.length; i++) {
    const cfg = JOURNEY_LANDMARKS[i];

    // Architectural terrace plinth anchored along the journey route
    const plinthGroup = new THREE.Group();
    plinthGroup.position.set(
      cfg.journeyPosition.x,
      cfg.journeyPosition.y - 1.15,
      cfg.journeyPosition.z,
    );

    const plinthBase = new THREE.Mesh(plinthBaseGeo, materials.titaniumDark);
    const plinthStem = new THREE.Mesh(plinthStemGeo, materials.obsidianMatte);
    plinthStem.position.y = -0.75;
    const plinthGlass = new THREE.Mesh(plinthGlassGeo, materials.smokedGlass);
    plinthGlass.position.y = 0.09;
    plinthGlass.renderOrder = 2;

    const plinthRingMat = new THREE.MeshBasicMaterial({
      color: cfg.accentHex,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const plinthRing = new THREE.Mesh(plinthCollarGeo, plinthRingMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.08;

    plinthGroup.add(plinthBase, plinthStem, plinthGlass, plinthRing);
    group.add(plinthGroup);

    // Movable sculptural node group (transforms smoothly from journey plinth -> integrated ecosystem)
    const sculptureRoot = new THREE.Group();
    sculptureRoot.name = `journey-node-${cfg.nodeId}`;

    const icon = createNodeIcon(cfg.nodeId, materials);
    sculptureRoot.add(icon.group);

    const focusHaloMat = new THREE.MeshBasicMaterial({
      color: cfg.accentHex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const focusHalo = new THREE.Mesh(focusHaloGeo, focusHaloMat);
    focusHalo.rotation.x = Math.PI * 0.44;
    sculptureRoot.add(focusHalo);

    const hitProxy = new THREE.Mesh(hitGeo, hitMat);
    hitProxy.layers.set(1);
    hitProxy.userData = { nodeId: cfg.nodeId };
    sculptureRoot.add(hitProxy);

    const currentPosition = new THREE.Vector3(
      cfg.journeyPosition.x,
      cfg.journeyPosition.y,
      cfg.journeyPosition.z,
    );
    sculptureRoot.position.copy(currentPosition);

    group.add(sculptureRoot);
    hitProxies.push(hitProxy);
    nodePositions.set(cfg.nodeId, currentPosition);

    runtimes.push({
      config: cfg,
      sculptureRoot,
      icon,
      focusHalo,
      focusHaloMat,
      plinthRingMat,
      plinthGroup,
      hitProxy,
      currentPosition,
      smoothedFocus: 0,
    });
  }

  return {
    group,
    hitProxies,
    nodePositions,
    update(progress, elapsed, activeNodeId, hoveredNodeId, preset, reducedMotion) {
      // Between 0.74 and 0.885, all seven sculptures lift off their route terraces
      // and converge into the balanced Integrated Ecosystem formation at ECOSYSTEM_CENTER.
      const convergeT = smootherstep(0.74, 0.885, progress);
      const ecosystemComplete = smoothstep(0.84, 0.95, progress);

      for (let i = 0; i < runtimes.length; i++) {
        const rt = runtimes[i];
        const cfg = rt.config;
        const nodeMeta = GROWTH_NODE_MAP[cfg.nodeId];

        // Scale the ecosystem spread responsively so mobile portrait frames all 7 nodes cleanly
        const ecoX =
          ECOSYSTEM_CENTER.x + nodeMeta.targetPosition.x * preset.targetSpreadX;
        const ecoY =
          ECOSYSTEM_CENTER.y + nodeMeta.targetPosition.y * preset.targetSpreadY;
        const ecoZ =
          ECOSYSTEM_CENTER.z + nodeMeta.targetPosition.z * preset.targetSpreadZ;

        // Slight responsive tightening of lateral journey positions on mobile portrait
        const lateralScale = preset.tier === 'mobile' ? 0.58 : preset.tier === 'tablet' ? 0.82 : 1.0;
        const jX = cfg.journeyPosition.x * lateralScale;
        const jY = cfg.journeyPosition.y;
        const jZ = cfg.journeyPosition.z;

        rt.plinthGroup.position.set(jX, jY - 1.15, jZ);

        // Smooth arc lift during convergence so nodes glide over architecture without clipping
        const arcLift = Math.sin(convergeT * Math.PI) * (1.25 + (i % 3) * 0.35);

        const baseX = THREE.MathUtils.lerp(jX, ecoX, convergeT);
        const baseY = THREE.MathUtils.lerp(jY, ecoY, convergeT) + arcLift;
        const baseZ = THREE.MathUtils.lerp(jZ, ecoZ, convergeT);

        // Subtle bounded floating oscillation (damped smoothly when locked in ecosystem)
        const f = nodeMeta.floating;
        const floatAmp = reducedMotion ? 0 : (1 - ecosystemComplete * 0.65) * 0.58;
        const floatX = Math.sin(elapsed * f.frequencyX + f.phase) * f.amplitudeX * floatAmp;
        const floatY = Math.cos(elapsed * f.frequencyY + f.phase * 1.2) * f.amplitudeY * floatAmp;
        const floatZ = Math.sin(elapsed * f.frequencyZ + f.phase * 0.8) * f.amplitudeZ * floatAmp;

        rt.currentPosition.set(baseX + floatX, baseY + floatY, baseZ + floatZ);
        rt.sculptureRoot.position.copy(rt.currentPosition);

        // Activation of each custom 3D icon ramps cleanly as the camera approaches its terrace
        const activation = smoothstep(cfg.approachStart, cfg.approachEnd, progress);
        const isActive = activeNodeId === cfg.nodeId;
        const isHovered = hoveredNodeId === cfg.nodeId;

        const targetFocus = isActive ? 1.0 : isHovered ? 0.68 : ecosystemComplete * 0.35;
        rt.smoothedFocus += (targetFocus - rt.smoothedFocus) * (reducedMotion ? 0.5 : 0.14);

        // Slightly larger hero sculptural presence along the journey, calibrated scale in the ecosystem
        const journeyHeroScale = THREE.MathUtils.lerp(1.22, 0.96, convergeT);
        const finalScale =
          preset.nodeScale * journeyHeroScale * (0.92 + activation * 0.08 + rt.smoothedFocus * 0.08);
        rt.sculptureRoot.scale.setScalar(finalScale);

        if (!reducedMotion) {
          rt.sculptureRoot.rotation.y = Math.sin(elapsed * f.rotationSpeedY + f.phase) * 0.25;
          rt.sculptureRoot.rotation.x =
            Math.cos(elapsed * f.rotationSpeedY * 0.8 + f.phase) * f.tiltAmplitude;
        } else {
          rt.sculptureRoot.rotation.set(0, 0, 0);
        }

        rt.icon.update(activation, rt.smoothedFocus, elapsed, reducedMotion);

        // Plinth ring illuminates as traveler approaches this stage
        rt.plinthRingMat.opacity = 0.14 + activation * 0.28 + (isActive ? 0.35 : 0);

        // Precision focus halo
        const haloOpacity = rt.smoothedFocus * 0.44;
        rt.focusHalo.visible = haloOpacity > 0.015;
        if (rt.focusHalo.visible) {
          rt.focusHaloMat.opacity = haloOpacity;
          rt.focusHalo.scale.setScalar(0.95 + rt.smoothedFocus * 0.14);
          if (!reducedMotion) {
            rt.focusHalo.rotation.z = elapsed * 0.22 + f.phase;
          }
        }
      }
    },
    dispose() {
      for (let i = 0; i < runtimes.length; i++) {
        runtimes[i].icon.dispose();
        runtimes[i].focusHaloMat.dispose();
        runtimes[i].plinthRingMat.dispose();
      }
      for (let i = 0; i < sharedGeos.length; i++) {
        sharedGeos[i].dispose();
      }
      hitMat.dispose();
    },
  };
}
