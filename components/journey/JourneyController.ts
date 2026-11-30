import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { GrowthNodeId } from '@/components/growth-network/config/growth-nodes';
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

export interface JourneyControllerOptions {
  container: HTMLElement;
  initialProgress: number;
  reducedMotion: boolean;
  onNodeSelect?: (nodeId: GrowthNodeId) => void;
  onNodeHover?: (nodeId: GrowthNodeId | null) => void;
  onContextLost?: () => void;
}

const _accentColor = new THREE.Color();
const _lightTarget = new THREE.Vector3();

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
    grad.addColorStop(0.35, 'rgba(59, 130, 246, 0.42)');
    grad.addColorStop(1, 'rgba(7, 11, 24, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Production Three.js WebGL engine for the NOORATEAM Immersive 3D Journey Landing Page.
 * Drives continuous camera travel along the curved architectural pathway, lighting & fog
 * mood transitions, the 7 sculptural landmarks, and their convergence into the unified
 * Integrated Ecosystem network.
 */
export class JourneyController {
  private readonly container: HTMLElement;
  private readonly isSoftwareGl: boolean;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly fog: THREE.FogExp2;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly envRenderTarget: THREE.WebGLRenderTarget;

  private readonly materials: GrowthMaterialLibrary;
  private readonly journeyPath: JourneyPathHandle;
  private readonly landmarks: JourneyLandmarksHandle;
  private readonly connections: NetworkConnectionsHandle;
  private readonly cameraController: JourneyCameraHandle;

  private readonly keyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly travelerLight: THREE.PointLight;
  private readonly particles: THREE.Points;
  private readonly particlesGeo: THREE.BufferGeometry;
  private readonly particlesMat: THREE.PointsMaterial;
  private readonly particleTexture: THREE.CanvasTexture;
  private readonly maxParticles = 140;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2(0, 0);

  private preset: ResponsiveScenePreset;
  private targetProgress: number;
  private renderedProgress: number;
  private reducedMotion: boolean;
  private hoveredNodeId: GrowthNodeId | null = null;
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
  private readonly onContextLost?: () => void;

  constructor(options: JourneyControllerOptions) {
    this.container = options.container;
    this.targetProgress = clamp01(options.initialProgress);
    this.renderedProgress = this.targetProgress;
    this.reducedMotion = options.reducedMotion;
    this.onNodeSelect = options.onNodeSelect;
    this.onNodeHover = options.onNodeHover;
    this.onContextLost = options.onContextLost;

    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.preset = RESPONSIVE_PRESETS[getViewportTier(width)];

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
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
    this.scene.background = new THREE.Color(GROWTH_COLORS.bgHex);
    this.fog = new THREE.FogExp2(GROWTH_COLORS.bgHex, 0.017);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(this.preset.fov, width / height, 0.1, 180);
    this.raycaster.layers.set(1);

    // Studio RoomEnvironment reflection map for rich metallic bevels and smoked glass
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.65;
    roomEnv.dispose();
    pmrem.dispose();

    // Cinematic 3-point + travelling dynamic point lighting rig
    const hemiLight = new THREE.HemisphereLight(0x526ba8, 0x080c1b, 0.74);
    this.scene.add(hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xe4eeff, 1.85);
    this.keyLight.position.set(12, 16, 14);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(GROWTH_COLORS.violetHex, 1.15);
    this.rimLight.position.set(-14, 7, -12);
    this.scene.add(this.rimLight);

    const counterBlueLight = new THREE.DirectionalLight(GROWTH_COLORS.blueHex, 0.72);
    counterBlueLight.position.set(10, -6, -18);
    this.scene.add(counterBlueLight);

    this.travelerLight = new THREE.PointLight(GROWTH_COLORS.violetHex, 4.2, 22, 1.5);
    this.travelerLight.position.set(0, 2.2, 20);
    this.scene.add(this.travelerLight);

    // Sparse atmospheric dust distributed deterministically along the full Z-corridor
    const particlePositions = new Float32Array(this.maxParticles * 3);
    const particleColors = new Float32Array(this.maxParticles * 3);
    const cViolet = new THREE.Color(GROWTH_COLORS.violetHex);
    const cBlue = new THREE.Color(GROWTH_COLORS.blueHex);
    const cSilver = new THREE.Color(0x94a3b8);

    let seed = 79193;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < this.maxParticles; i++) {
      const z = 30 - nextRand() * 155;
      const altitudeAlongRoute = ((30 - z) / 155) * 10.5;
      const angle = nextRand() * Math.PI * 2;
      const radial = 3.2 + nextRand() * 11.5;
      particlePositions[i * 3] = Math.cos(angle) * radial;
      particlePositions[i * 3 + 1] = -2.2 + altitudeAlongRoute + (nextRand() - 0.5) * 9.0;
      particlePositions[i * 3 + 2] = z;

      const pick = nextRand();
      const col = pick < 0.36 ? cViolet : pick < 0.72 ? cBlue : cSilver;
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
      size: 0.22,
      map: this.particleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this.particles = new THREE.Points(this.particlesGeo, this.particlesMat);
    this.scene.add(this.particles);

    // Core architectural journey components
    this.materials = createGrowthMaterialLibrary(this.isSoftwareGl);
    this.journeyPath = createJourneyPath(this.materials);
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

    // Lifecycle observers and input listeners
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
    }
    this.ensureLoopRunning();
  }

  private readonly handleResize = (): void => {
    if (this.isDisposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    const nextTier = getViewportTier(width);
    if (nextTier !== this.preset.tier) {
      this.preset = RESPONSIVE_PRESETS[nextTier];
      this.particlesGeo.setDrawRange(0, Math.min(this.preset.particleCount, this.maxParticles));
    }
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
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

    // Throttle raycasts to ~20Hz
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

  private stepScene(delta: number): void {
    const dt = Math.min(delta, 0.1);

    if (this.reducedMotion || dt === 0) {
      this.renderedProgress = this.targetProgress;
    } else {
      const diff = this.targetProgress - this.renderedProgress;
      if (Math.abs(diff) < 0.0002) {
        this.renderedProgress = this.targetProgress;
      } else {
        const smoothAlpha = 1 - Math.exp(-10.5 * dt);
        this.renderedProgress += diff * smoothAlpha;
      }
    }

    if (!this.reducedMotion) {
      this.elapsedSeconds += dt;
    }

    const pointerAlpha = dt === 0 ? 1 : 1 - Math.exp(-5 * dt);
    this.smoothedPointerX += (this.pointerNormX - this.smoothedPointerX) * pointerAlpha;
    this.smoothedPointerY += (this.pointerNormY - this.smoothedPointerY) * pointerAlpha;

    const activeStage = getActiveJourneyStage(this.renderedProgress);
    const activeNodeId: GrowthNodeId | null = activeStage.nodeId ?? null;

    // 1. Update architectural pathway & portals
    this.journeyPath.update(this.renderedProgress, this.elapsedSeconds, this.reducedMotion);

    // 2. Update 7 sculptural landmarks & their Section 10 convergence
    this.landmarks.update(
      this.renderedProgress,
      this.elapsedSeconds,
      activeNodeId,
      this.hoveredNodeId,
      this.preset,
      this.reducedMotion,
    );

    // 3. Map convergence window [0.76 -> 0.94] onto network connection formation [0 -> 1]
    const ecosystemEdgeProgress = smoothstep(0.76, 0.94, this.renderedProgress);
    this.connections.update(
      this.landmarks.nodePositions,
      ecosystemEdgeProgress,
      this.hoveredNodeId ?? activeNodeId,
      this.elapsedSeconds,
      this.reducedMotion,
      this.preset.targetSpreadX,
      this.preset.targetSpreadY,
      this.preset.targetSpreadZ,
    );

    // 4. Update scroll-driven camera choreography
    this.cameraController.update(
      this.renderedProgress,
      dt,
      this.smoothedPointerX,
      this.smoothedPointerY,
      this.preset,
      this.reducedMotion,
    );

    // 5. Synchronize travelling light and volumetric fog density with camera progression
    this.fog.density += (this.cameraController.currentFogDensity - this.fog.density) * 0.08;

    if (activeNodeId) {
      const pos = this.landmarks.nodePositions.get(activeNodeId);
      if (pos) {
        _lightTarget.set(pos.x, pos.y + 1.2, pos.z + 2.4);
      }
    } else {
      _lightTarget.set(
        this.cameraController.currentLookTarget.x,
        this.cameraController.currentLookTarget.y + 1.4,
        this.cameraController.currentLookTarget.z + 3.2,
      );
    }

    this.travelerLight.position.lerp(_lightTarget, dt === 0 ? 1 : 0.1);
    _accentColor.setHex(this.cameraController.currentAccentHex);
    this.travelerLight.color.lerp(_accentColor, dt === 0 ? 1 : 0.08);
    this.rimLight.color.lerp(_accentColor, dt === 0 ? 1 : 0.05);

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
