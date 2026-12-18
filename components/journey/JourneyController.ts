import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  GROWTH_NODES,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import {
  clamp01,
  getViewportTier,
  GROWTH_COLORS,
  RESPONSIVE_PRESETS,
  type ResponsiveScenePreset,
  smoothstep,
} from '@/components/growth-network/config/scene-settings';
import {
  createGrowthMaterialLibrary,
  type GrowthMaterialLibrary,
} from '@/components/growth-network/materials';
import {
  createNetworkConnections,
  type NetworkConnectionsHandle,
} from '@/components/growth-network/NetworkConnections';
import { getActiveJourneyStage } from './config/journey-stages';
import { createJourneyCamera, type JourneyCameraHandle } from './JourneyCamera';
import { createJourneyLandmarks, type JourneyLandmarksHandle } from './JourneyLandmarks';
import { createJourneyPath, type JourneyPathHandle } from './JourneyPath';

export interface ProjectedStageMarker {
  nodeId: GrowthNodeId;
  x: number;
  y: number;
  visible: boolean;
  scale: number;
  opacity: number;
  distance: number;
  isActive: boolean;
  isHovered: boolean;
  zIndex: number;
}

export interface JourneyControllerOptions {
  container: HTMLElement;
  initialProgress: number;
  reducedMotion: boolean;
  initialTheme?: 'dark' | 'light';
  onNodeSelect?: (nodeId: GrowthNodeId) => void;
  onNodeHover?: (nodeId: GrowthNodeId | null) => void;
  onMarkersProject?: (markers: readonly ProjectedStageMarker[], viewportWidth: number) => void;
  onContextLost?: () => void;
}

const _accentColor = new THREE.Color();
const _darkBgColor = new THREE.Color(GROWTH_COLORS.bgHex);
const _lightBgColor = new THREE.Color(0xeef2f8);
const _darkHemiSky = new THREE.Color(0x5d78c2);
const _lightHemiSky = new THREE.Color(0xf8fbff);
const _darkHemiGround = new THREE.Color(0x080c1b);
const _lightHemiGround = new THREE.Color(0xcbd5e1);
const _darkKeyColor = new THREE.Color(0xe6f0ff);
const _lightKeyColor = new THREE.Color(0xffffff);
const _darkParticleTint = new THREE.Color(0xffffff);
const _lightParticleTint = new THREE.Color(0x4f46e5);
const _darkLeftCyanColor = new THREE.Color(0x38bdf8);
const _lightLeftCyanColor = new THREE.Color(0x0284c7);
const _darkAmberTunnelColor = new THREE.Color(0xf59e0b);
const _lightAmberTunnelColor = new THREE.Color(0xd97706);
const _darkVioletSummitColor = new THREE.Color(GROWTH_COLORS.violetHex);
const _lightVioletSummitColor = new THREE.Color(0x6d28d9);
const _blendedAmberColor = new THREE.Color();
const _blendedVioletColor = new THREE.Color();
const _lightTarget = new THREE.Vector3();
const _cyanLightTarget = new THREE.Vector3();
const _amberLightTarget = new THREE.Vector3();
const _projVec = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererString = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererString);
  } catch {
    return true;
  }
}

function createCorridorParticleTexture(): THREE.CanvasTexture {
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
    grad.addColorStop(0, 'rgba(248, 250, 252, 0.95)');
    grad.addColorStop(0.38, 'rgba(99, 102, 241, 0.45)');
    grad.addColorStop(1, 'rgba(7, 11, 24, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Production Three.js WebGL engine for the redesigned NOORATEAM 3D Journey.
 * Drives continuous scroll choreography along the fluid luminous light-ribbon,
 * soft orbital waypoint stations, summit constellation convergence, and real-time
 * zero-GC 3D-to-2D screen-space projection for floating stage title + icon markers.
 */
export class JourneyController {
  private readonly container: HTMLElement;
  private readonly isSoftwareGl: boolean;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly sceneBgColor: THREE.Color;
  private readonly fog: THREE.FogExp2;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly envRenderTarget: THREE.WebGLRenderTarget;

  private readonly materials: GrowthMaterialLibrary;
  private readonly journeyPath: JourneyPathHandle;
  private readonly landmarks: JourneyLandmarksHandle;
  private readonly connections: NetworkConnectionsHandle;
  private readonly cameraController: JourneyCameraHandle;

  private readonly hemiLight: THREE.HemisphereLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly counterBlueLight: THREE.DirectionalLight;
  private readonly travelerLight: THREE.PointLight;
  private readonly leftCyanLight: THREE.PointLight;
  private readonly rightAmberLight: THREE.PointLight;
  private readonly particles: THREE.Points;
  private readonly particlesGeo: THREE.BufferGeometry;
  private readonly particlesMat: THREE.PointsMaterial;
  private readonly particleTexture: THREE.CanvasTexture;
  private readonly maxParticles = 56;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2(0, 0);
  private readonly projectedMarkers: ProjectedStageMarker[];

  private viewportWidth: number;
  private viewportHeight: number;
  private viewportBottomInsetPx = 0;
  private currentViewOffsetY = 0;
  private preset: ResponsiveScenePreset;
  private targetProgress: number;
  private renderedProgress: number;
  private targetLightBlend: number;
  private currentLightBlend: number;
  private isLightParticlesActive = false;
  private reducedMotion: boolean;
  private hoveredNodeId: GrowthNodeId | null = null;
  private externalHoveredNodeId: GrowthNodeId | null = null;
  private lastRaycastTime = 0;

  private pointerNormX = 0;
  private pointerNormY = 0;
  private smoothedPointerX = 0;
  private smoothedPointerY = 0;

  private isDisposed = false;
  private isVisibleInViewport = true;
  private isDocumentVisible = true;
  private frameId = 0;
  private isTimeoutFrame = false;
  private lastTimestamp = 0;
  private elapsedSeconds = 0;

  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;
  private readonly onNodeSelect?: (nodeId: GrowthNodeId) => void;
  private readonly onNodeHover?: (nodeId: GrowthNodeId | null) => void;
  private readonly onMarkersProject?: (
    markers: readonly ProjectedStageMarker[],
    viewportWidth: number,
  ) => void;
  private readonly onContextLost?: () => void;

  constructor(options: JourneyControllerOptions) {
    this.container = options.container;
    this.targetProgress = clamp01(options.initialProgress);
    this.renderedProgress = this.targetProgress;
    this.targetLightBlend = options.initialTheme === 'light' ? 1 : 0;
    this.currentLightBlend = this.targetLightBlend;
    this.reducedMotion = options.reducedMotion;
    this.onNodeSelect = options.onNodeSelect;
    this.onNodeHover = options.onNodeHover;
    this.onMarkersProject = options.onMarkersProject;
    this.onContextLost = options.onContextLost;

    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.viewportWidth = width;
    this.viewportHeight = height;
    this.preset = RESPONSIVE_PRESETS[getViewportTier(width)];

    // Pre-allocated marker projection pool (zero GC per frame)
    this.projectedMarkers = GROWTH_NODES.map((node) => ({
      nodeId: node.id,
      x: 0,
      y: 0,
      visible: false,
      scale: 1,
      opacity: 0,
      distance: 100,
      isActive: false,
      isHovered: false,
      zIndex: 1,
    }));

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, this.preset.maxDpr),
    );
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.sceneBgColor = new THREE.Color(GROWTH_COLORS.bgHex);
    this.scene.background = this.sceneBgColor;
    this.fog = new THREE.FogExp2(GROWTH_COLORS.bgHex, 0.015);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(this.preset.fov, width / height, 0.1, 185);
    this.raycaster.layers.set(1);

    // Studio RoomEnvironment reflection map for smooth metallic and glass sheens
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.68;
    roomEnv.dispose();
    pmrem.dispose();

    // Soft atmospheric 3-point + travelling dynamic point lighting rig
    this.hemiLight = new THREE.HemisphereLight(0x5d78c2, 0x080c1b, 0.78);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xe6f0ff, 1.75);
    this.keyLight.position.set(12, 16, 14);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(GROWTH_COLORS.violetHex, 1.2);
    this.rimLight.position.set(-14, 7, -12);
    this.scene.add(this.rimLight);

    this.counterBlueLight = new THREE.DirectionalLight(GROWTH_COLORS.blueHex, 0.76);
    this.counterBlueLight.position.set(10, -6, -18);
    this.scene.add(this.counterBlueLight);

    this.travelerLight = new THREE.PointLight(GROWTH_COLORS.violetHex, 4.2, 24, 1.45);
    this.travelerLight.position.set(0, 2.2, 20);
    this.scene.add(this.travelerLight);

    // Complementary cool-cyan (left) and warm-amber (right) tunnel bounce lights
    // casting balanced metallic reflections onto the central brushed-steel walkway & circular ribs
    this.leftCyanLight = new THREE.PointLight(0x38bdf8, 5.2, 24, 1.45);
    this.leftCyanLight.position.set(-3.4, 2.6, 16);
    this.scene.add(this.leftCyanLight);

    this.rightAmberLight = new THREE.PointLight(0xf59e0b, 4.8, 24, 1.45);
    this.rightAmberLight.position.set(3.4, 2.2, 16);
    this.scene.add(this.rightAmberLight);

    // Soft atmospheric luminous dust distributed deterministically along the ascending corridor
    const particlePositions = new Float32Array(this.maxParticles * 3);
    const particleColors = new Float32Array(this.maxParticles * 3);
    const cViolet = new THREE.Color(GROWTH_COLORS.violetHex);
    const cBlue = new THREE.Color(GROWTH_COLORS.blueHex);
    const cCyan = new THREE.Color(GROWTH_COLORS.cyanHex);

    let seed = 79193;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < this.maxParticles; i++) {
      const z = 30 - nextRand() * 155;
      const altitudeAlongRoute = ((30 - z) / 155) * 10.5;
      const angle = nextRand() * Math.PI * 2;
      const radial = 3.0 + nextRand() * 12.0;
      particlePositions[i * 3] = Math.cos(angle) * radial;
      particlePositions[i * 3 + 1] = -2.0 + altitudeAlongRoute + (nextRand() - 0.5) * 9.5;
      particlePositions[i * 3 + 2] = z;

      const pick = nextRand();
      const col = pick < 0.4 ? cViolet : pick < 0.78 ? cBlue : cCyan;
      particleColors[i * 3] = col.r;
      particleColors[i * 3 + 1] = col.g;
      particleColors[i * 3 + 2] = col.b;
    }

    this.particlesGeo = new THREE.BufferGeometry();
    this.particlesGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    this.particlesGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
    this.particlesGeo.setDrawRange(0, Math.min(this.preset.particleCount, this.maxParticles));

    this.particleTexture = createCorridorParticleTexture();
    this.particlesMat = new THREE.PointsMaterial({
      size: 0.16,
      map: this.particleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this.particles = new THREE.Points(this.particlesGeo, this.particlesMat);
    this.scene.add(this.particles);

    // Core redesigned 3D journey modules (with sharp grazing-angle anisotropy on walkway textures)
    this.materials = createGrowthMaterialLibrary(this.isSoftwareGl);
    const maxAniso = this.isSoftwareGl
      ? 1
      : Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.journeyPath = createJourneyPath(this.materials, maxAniso);
    this.scene.add(this.journeyPath.group);

    this.landmarks = createJourneyLandmarks(this.materials);
    this.scene.add(this.landmarks.group);

    this.connections = createNetworkConnections();
    this.scene.add(this.connections.group);

    this.cameraController = createJourneyCamera(this.camera);

    // Deterministic initial frame
    this.cameraController.snapToProgress(this.renderedProgress, this.preset);
    this.stepScene(0);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Lifecycle observers & input listeners
    this.resizeObserver = new ResizeObserver(this.handleResize);
    this.resizeObserver.observe(this.container);

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        this.isVisibleInViewport = visible;
        if (visible && this.isDocumentVisible) {
          this.ensureLoopRunning();
        }
      },
      { threshold: 0.01 },
    );
    this.intersectionObserver.observe(this.container);

    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove, {
      passive: true,
    });
    this.renderer.domElement.addEventListener('pointerleave', this.handlePointerLeave, {
      passive: true,
    });
    this.renderer.domElement.addEventListener('click', this.handleClick);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleWebGLContextLost);
    this.renderer.domElement.addEventListener(
      'webglcontextrestored',
      this.handleWebGLContextRestored,
    );

    this.lastTimestamp = performance.now();
    this.startLoop();
  }

  public setProgress(progress: number): void {
    this.targetProgress = clamp01(progress);
    if (this.reducedMotion) {
      this.renderedProgress = this.targetProgress;
    }
    this.ensureLoopRunning();
  }

  public setReducedMotion(enabled: boolean): void {
    this.reducedMotion = enabled;
    if (enabled) {
      this.renderedProgress = this.targetProgress;
      this.currentLightBlend = this.targetLightBlend;
    }
    this.ensureLoopRunning();
  }

  public setTheme(theme: 'dark' | 'light'): void {
    this.targetLightBlend = theme === 'light' ? 1 : 0;
    if (this.reducedMotion) {
      this.currentLightBlend = this.targetLightBlend;
    }
    this.ensureLoopRunning();
  }

  public setExternalHoveredNode(nodeId: GrowthNodeId | null): void {
    this.externalHoveredNodeId = nodeId;
    this.ensureLoopRunning();
  }

  public setViewportBottomInset(heightPx: number): void {
    const next = Math.max(0, Math.round(heightPx));
    if (Math.abs(next - this.viewportBottomInsetPx) < 2) return;
    this.viewportBottomInsetPx = next;
    this.ensureLoopRunning();
  }

  private applyCameraViewOffset(): void {
    const w = this.viewportWidth;
    const h = this.viewportHeight;
    if (Math.abs(this.currentViewOffsetY) > 0.25) {
      this.camera.setViewOffset(w, h, 0, this.currentViewOffsetY, w, h);
    } else if (this.camera.view) {
      this.camera.clearViewOffset();
    }
  }

  private readonly handleResize = (): void => {
    if (this.isDisposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.viewportWidth = width;
    this.viewportHeight = height;

    const nextTier = getViewportTier(width);
    if (nextTier !== this.preset.tier) {
      this.preset = RESPONSIVE_PRESETS[nextTier];
      this.particlesGeo.setDrawRange(0, Math.min(this.preset.particleCount, this.maxParticles));
    }
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.applyCameraViewOffset();
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, this.preset.maxDpr),
    );
    this.renderer.setSize(width, height, false);
    this.stepScene(0);
    this.renderer.render(this.scene, this.camera);
  };

  private readonly handleVisibilityChange = (): void => {
    this.isDocumentVisible = !document.hidden;
    if (this.isDocumentVisible && this.isVisibleInViewport) {
      this.lastTimestamp = performance.now();
      this.ensureLoopRunning();
    } else {
      this.cancelScheduledFrame();
    }
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (this.isDisposed || event.pointerType === 'touch') return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    this.pointerNormX = THREE.MathUtils.clamp(nx, -1, 1);
    this.pointerNormY = THREE.MathUtils.clamp(ny, -1, 1);

    const now = performance.now();
    if (now - this.lastRaycastTime < 50) return;
    this.lastRaycastTime = now;

    this.pointerNdc.set(this.pointerNormX, this.pointerNormY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.landmarks.hitProxies, false);
    const nextHover =
      hits.length > 0 ? ((hits[0].object.userData?.nodeId as GrowthNodeId) ?? null) : null;

    if (nextHover !== this.hoveredNodeId) {
      this.hoveredNodeId = nextHover;
      this.renderer.domElement.style.cursor = nextHover ? 'pointer' : 'default';
      this.onNodeHover?.(nextHover);
    }
  };

  private readonly handlePointerLeave = (): void => {
    this.pointerNormX = 0;
    this.pointerNormY = 0;
    if (this.hoveredNodeId !== null) {
      this.hoveredNodeId = null;
      this.renderer.domElement.style.cursor = 'default';
      this.onNodeHover?.(null);
    }
  };

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.isDisposed || !this.onNodeSelect) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    this.pointerNdc.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -(((event.clientY - rect.top) / rect.height) * 2 - 1),
    );
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.landmarks.hitProxies, false);
    if (hits.length > 0) {
      const nodeId = hits[0].object.userData?.nodeId as GrowthNodeId | undefined;
      if (nodeId) {
        this.onNodeSelect(nodeId);
      }
    }
  };

  private readonly handleWebGLContextLost = (event: Event): void => {
    event.preventDefault();
    this.cancelScheduledFrame();
    this.onContextLost?.();
  };

  private readonly handleWebGLContextRestored = (): void => {
    if (this.isDisposed) return;
    this.lastTimestamp = performance.now();
    this.ensureLoopRunning();
  };

  private projectStageMarkers(
    activeNodeId: GrowthNodeId | null,
    effectiveHoveredId: GrowthNodeId | null,
  ): void {
    if (!this.onMarkersProject) return;

    this.camera.updateMatrixWorld();
    const w = this.viewportWidth;
    const h = this.viewportHeight;
    const isHeroView = this.renderedProgress < 0.11;
    const isSummitView = this.renderedProgress >= 0.79;
    const isMobile = w < 768;

    const activeIndex = activeNodeId ? GROWTH_NODES.findIndex((n) => n.id === activeNodeId) : -1;

    for (let i = 0; i < GROWTH_NODES.length; i++) {
      const node = GROWTH_NODES[i];
      const out = this.projectedMarkers[i];
      const anchor = this.landmarks.markerAnchorPositions.get(node.id);

      // Keep the Hero opening view completely clean and uncluttered
      if (!anchor || isHeroView) {
        out.visible = false;
        out.opacity = 0;
        continue;
      }

      const isActive = activeNodeId === node.id;
      const isHovered = effectiveHoveredId === node.id;
      const isNextUpcoming = activeIndex >= 0 && i === activeIndex + 1;
      const isFirstEntering = activeIndex === -1 && !isSummitView && i === 0;

      // During the main journey, only show the active station + 1 upcoming hint (or hovered) to prevent visual clutter
      if (!isSummitView && !isActive && !isHovered && !isNextUpcoming && !isFirstEntering) {
        out.visible = false;
        out.opacity = 0;
        continue;
      }

      const dist = this.camera.position.distanceTo(anchor);
      _projVec.copy(anchor).project(this.camera);

      const inFront = _projVec.z >= -1 && _projVec.z <= 1;
      const rawX = (_projVec.x * 0.5 + 0.5) * w;
      const rawY = (-_projVec.y * 0.5 + 0.5) * h;

      // Reserve live margins for the top bar and the dynamically measured bottom dock HUD
      const liveBottomClearance = Math.max(48, this.viewportBottomInsetPx + 18);
      const horizontalEdgeSafe = isMobile ? 74 : 104;
      const activeMinX = Math.min(w * 0.5, horizontalEdgeSafe);
      const activeMaxX = Math.max(activeMinX, w - horizontalEdgeSafe);
      const activeTopSafe = isMobile ? 94 : 104;
      const activeBottomSafe = Math.max(activeTopSafe + 24, h - liveBottomClearance);

      const marginX = isMobile ? 52 : 84;
      const topSafe = isMobile ? 84 : 94;
      const bottomSafe = Math.max(topSafe + 20, h - liveBottomClearance + 6);

      const sx = isActive ? THREE.MathUtils.clamp(rawX, activeMinX, activeMaxX) : rawX;
      const sy = isActive ? THREE.MathUtils.clamp(rawY, activeTopSafe, activeBottomSafe) : rawY;

      const inBounds = isActive
        ? inFront
        : inFront &&
          sx >= marginX &&
          sx <= w - marginX &&
          sy >= topSafe &&
          sy <= bottomSafe;

      const maxVisibleDist = isMobile ? 32 : 48;
      const distFactor = 1 - smoothstep(10, maxVisibleDist, dist);
      const nearFade = smoothstep(2.2, 4.6, dist);

      let opacity = distFactor * nearFade;
      if (isActive) {
        opacity = 1;
      } else if (isHovered) {
        opacity = Math.max(opacity, 0.96);
      } else if (isSummitView) {
        opacity *= isMobile ? 0.58 : 0.78;
      } else {
        // Subtle upcoming station preview ahead on the neon path
        opacity *= isMobile ? 0.42 : 0.62;
      }

      const scale = isActive
        ? 1.0
        : isHovered
          ? 1.02
          : THREE.MathUtils.clamp(0.76 + distFactor * 0.2, 0.74, 0.94);

      out.x = sx;
      out.y = sy;
      out.distance = dist;
      out.scale = scale;
      out.opacity = clamp01(opacity);
      out.visible = inBounds && out.opacity > 0.08;
      out.isActive = isActive;
      out.isHovered = isHovered;
      out.zIndex = isActive ? 45 : isHovered ? 38 : Math.max(2, Math.round(30 - dist * 0.45));
    }

    this.onMarkersProject(this.projectedMarkers, w);
  }

  private stepScene(delta: number): void {
    const dt = Math.min(Math.max(delta, 0), 0.05);

    if (this.reducedMotion || dt === 0) {
      this.renderedProgress = this.targetProgress;
    } else {
      const diff = this.targetProgress - this.renderedProgress;
      if (Math.abs(diff) < 0.0001) {
        this.renderedProgress = this.targetProgress;
      } else {
        const smoothAlpha = 1 - Math.exp(-22.0 * dt);
        this.renderedProgress += diff * smoothAlpha;
      }
    }

    if (this.reducedMotion || dt === 0) {
      this.currentLightBlend = this.targetLightBlend;
    } else {
      const themeDiff = this.targetLightBlend - this.currentLightBlend;
      if (Math.abs(themeDiff) < 0.0005) {
        this.currentLightBlend = this.targetLightBlend;
      } else {
        this.currentLightBlend = THREE.MathUtils.damp(
          this.currentLightBlend,
          this.targetLightBlend,
          6.5,
          dt,
        );
      }
    }

    const lb = this.currentLightBlend;

    if (!this.reducedMotion) {
      this.elapsedSeconds += dt;
    }

    const pointerAlpha = dt === 0 ? 1 : 1 - Math.exp(-6.5 * dt);
    this.smoothedPointerX += (this.pointerNormX - this.smoothedPointerX) * pointerAlpha;
    this.smoothedPointerY += (this.pointerNormY - this.smoothedPointerY) * pointerAlpha;

    // 0. Smoothly adapt global scene atmosphere, PBR materials, lights, and particle blending to active theme
    this.materials.setThemeBlend(lb);

    this.sceneBgColor.copy(_darkBgColor).lerp(_lightBgColor, lb);
    this.fog.color.copy(this.sceneBgColor);

    this.hemiLight.color.copy(_darkHemiSky).lerp(_lightHemiSky, lb);
    this.hemiLight.groundColor.copy(_darkHemiGround).lerp(_lightHemiGround, lb);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.78, 1.45, lb);

    this.keyLight.color.copy(_darkKeyColor).lerp(_lightKeyColor, lb);
    this.keyLight.intensity = THREE.MathUtils.lerp(1.75, 2.05, lb);

    this.rimLight.intensity = THREE.MathUtils.lerp(1.2, 0.65, lb);
    this.counterBlueLight.intensity = THREE.MathUtils.lerp(0.76, 0.42, lb);

    this.travelerLight.intensity = THREE.MathUtils.lerp(4.2, 1.6, lb);
    this.leftCyanLight.intensity = THREE.MathUtils.lerp(5.2, 1.8, lb);
    this.rightAmberLight.intensity = THREE.MathUtils.lerp(4.8, 1.6, lb);
    this.leftCyanLight.color.copy(_darkLeftCyanColor).lerp(_lightLeftCyanColor, lb);

    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.68, 1.05, lb);
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(1.15, 1.02, lb);

    const useLightParticles = lb > 0.5;
    if (useLightParticles !== this.isLightParticlesActive) {
      this.isLightParticlesActive = useLightParticles;
      this.particlesMat.blending = useLightParticles
        ? THREE.NormalBlending
        : THREE.AdditiveBlending;
      this.particlesMat.needsUpdate = true;
    }
    this.particlesMat.opacity = THREE.MathUtils.lerp(0.22, 0.36, lb);
    this.particlesMat.color.copy(_darkParticleTint).lerp(_lightParticleTint, lb);

    const activeStage = getActiveJourneyStage(this.renderedProgress);
    const activeNodeId: GrowthNodeId | null = activeStage.nodeId ?? null;
    const effectiveHoveredId = this.externalHoveredNodeId ?? this.hoveredNodeId;

    // 1. Update fluid luminous light-ribbon, cloud floor & circular tunnel bays
    this.journeyPath.update(this.renderedProgress, this.elapsedSeconds, this.reducedMotion, lb);

    // 2. Update 7 soft luminous orbital waypoint stations & summit convergence
    this.landmarks.update(
      this.renderedProgress,
      this.elapsedSeconds,
      activeNodeId,
      effectiveHoveredId,
      this.preset,
      this.reducedMotion,
      lb,
    );

    // 3. Map summit convergence window [0.76 -> 0.94] onto network energy tubes
    const ecosystemEdgeProgress = smoothstep(0.76, 0.94, this.renderedProgress);
    this.connections.update(
      this.landmarks.nodePositions,
      ecosystemEdgeProgress,
      effectiveHoveredId ?? activeNodeId,
      this.elapsedSeconds,
      this.reducedMotion,
      this.preset.targetSpreadX,
      this.preset.targetSpreadY,
      this.preset.targetSpreadZ,
      lb,
    );

    // 4. Update scroll-driven camera choreography + dynamic bottom-dock frustum offset
    const isMobile = this.viewportWidth < 768;
    const headerPx = isMobile ? 56 : 64;
    const dockExpanded = this.viewportBottomInsetPx > 64;
    const extraZPullback = isMobile && dockExpanded ? 0.65 : 0;

    this.cameraController.update(
      this.renderedProgress,
      dt,
      this.smoothedPointerX,
      this.smoothedPointerY,
      this.preset,
      this.reducedMotion,
      extraZPullback,
    );

    const desiredViewOffsetY = dockExpanded
      ? isMobile
        ? THREE.MathUtils.clamp(
            (this.viewportBottomInsetPx - headerPx) * 0.6 + 18,
            0,
            this.viewportHeight * 0.25,
          )
        : THREE.MathUtils.clamp(
            (this.viewportBottomInsetPx - headerPx) * 0.34,
            0,
            this.viewportHeight * 0.14,
          )
      : 0;

    const offsetAlpha = dt === 0 || this.reducedMotion ? 1 : 1 - Math.exp(-12.0 * dt);
    this.currentViewOffsetY += (desiredViewOffsetY - this.currentViewOffsetY) * offsetAlpha;
    this.applyCameraViewOffset();

    // 5. Project all 7 stage anchors into 2D screen space for floating waypoint pins
    this.projectStageMarkers(activeNodeId, effectiveHoveredId);

    // 6. Synchronize travelling light, dual-tone tunnel bounce lights, and fog mood
    //    using frame-rate-independent exponential damping for 60Hz–240Hz parity
    const targetFogDensity =
      this.cameraController.currentFogDensity * THREE.MathUtils.lerp(1.0, 0.84, lb);
    const fogAlpha = dt === 0 ? 1 : 1 - Math.exp(-5.0 * dt);
    this.fog.density += (targetFogDensity - this.fog.density) * fogAlpha;

    const look = this.cameraController.currentLookTarget;
    if (activeNodeId) {
      const pos = this.landmarks.nodePositions.get(activeNodeId);
      if (pos) {
        _lightTarget.set(pos.x, pos.y + 1.2, pos.z + 2.4);
      }
    } else {
      _lightTarget.set(look.x, look.y + 1.4, look.z + 3.2);
    }

    // Dual-tone left cyan & right amber corridor bounce lights sweeping ahead of the camera
    const bounceZ = THREE.MathUtils.lerp(this.camera.position.z, look.z, 0.55);
    const bounceY = THREE.MathUtils.lerp(this.camera.position.y, look.y, 0.55) + 1.25;
    _cyanLightTarget.set(look.x - 3.3, bounceY + 0.35, bounceZ);
    _amberLightTarget.set(look.x + 3.3, bounceY - 0.1, bounceZ);

    const lightAlpha = dt === 0 ? 1 : 1 - Math.exp(-6.3 * dt);
    this.travelerLight.position.lerp(_lightTarget, lightAlpha);
    this.leftCyanLight.position.lerp(_cyanLightTarget, lightAlpha);
    this.rightAmberLight.position.lerp(_amberLightTarget, lightAlpha);

    const summitShift = smoothstep(0.68, 0.9, this.renderedProgress);
    _blendedAmberColor.copy(_darkAmberTunnelColor).lerp(_lightAmberTunnelColor, lb);
    _blendedVioletColor.copy(_darkVioletSummitColor).lerp(_lightVioletSummitColor, lb);
    this.rightAmberLight.color.copy(_blendedAmberColor).lerp(_blendedVioletColor, summitShift);

    _accentColor.setHex(this.cameraController.currentAccentHex);
    const accentAlpha = dt === 0 ? 1 : 1 - Math.exp(-5.0 * dt);
    const rimAlpha = dt === 0 ? 1 : 1 - Math.exp(-3.2 * dt);
    this.travelerLight.color.lerp(_accentColor, accentAlpha);
    this.rimLight.color.lerp(_accentColor, rimAlpha);

    if (!this.reducedMotion) {
      this.particles.position.y = Math.sin(this.elapsedSeconds * 0.18) * 0.25;
    }
  }

  private cancelScheduledFrame(): void {
    if (this.frameId !== 0) {
      if (this.isTimeoutFrame) {
        window.clearTimeout(this.frameId);
      } else {
        window.cancelAnimationFrame(this.frameId);
      }
      this.frameId = 0;
      this.isTimeoutFrame = false;
    }
  }

  private ensureLoopRunning(): void {
    if (this.isDisposed || !this.isVisibleInViewport || !this.isDocumentVisible) return;
    if (this.frameId === 0) {
      this.lastTimestamp = performance.now();
      this.startLoop();
    }
  }

  private startLoop(): void {
    if (this.isDisposed) return;
    this.isTimeoutFrame = false;
    this.frameId = window.requestAnimationFrame(this.tick);
  }

  private afterDraw(callback: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.isDisposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          this.isTimeoutFrame = true;
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.isTimeoutFrame = true;
          this.frameId = window.setTimeout(callback, 80);
        }
      };
      this.isTimeoutFrame = true;
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.isTimeoutFrame = true;
      this.frameId = window.setTimeout(callback, 80);
    }
  }

  private readonly tick = (): void => {
    this.frameId = 0;
    this.isTimeoutFrame = false;

    if (this.isDisposed || !this.isVisibleInViewport || !this.isDocumentVisible) {
      return;
    }

    const now = performance.now();
    const delta = (now - this.lastTimestamp) / 1000;
    this.lastTimestamp = now;

    this.stepScene(delta);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(() => {
        if (!this.isDisposed && this.isVisibleInViewport && this.isDocumentVisible) {
          this.tick();
        }
      });
    } else {
      this.isTimeoutFrame = false;
      this.frameId = window.requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    if (this.isDisposed) return;
    this.isDisposed = true;

    this.cancelScheduledFrame();
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerleave', this.handlePointerLeave);
    dom.removeEventListener('click', this.handleClick);
    dom.removeEventListener('webglcontextlost', this.handleWebGLContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleWebGLContextRestored);

    this.journeyPath.dispose();
    this.landmarks.dispose();
    this.connections.dispose();
    this.materials.dispose();
    this.particlesGeo.dispose();
    this.particlesMat.dispose();
    this.particleTexture.dispose();
    this.envRenderTarget.dispose();
    this.scene.environment = null;
    this.renderer.dispose();

    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
