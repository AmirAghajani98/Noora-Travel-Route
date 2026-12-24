import * as THREE from 'three';
import { createCameraController, type CameraControllerHandle } from './CameraController';
import {
  getActiveContentStage,
  GROWTH_NODE_MAP,
  GROWTH_NODES,
  type GrowthNodeId,
} from './config/growth-nodes';
import {
  clamp01,
  getViewportTier,
  GROWTH_COLORS,
  RESPONSIVE_PRESETS,
  type ResponsiveScenePreset,
} from './config/scene-settings';
import { createGrowthNode, type GrowthNodeRuntime } from './GrowthNode';
import { createGrowthMaterialLibrary, type GrowthMaterialLibrary } from './materials';
import {
  createNetworkConnections,
  type NetworkConnectionsHandle,
} from './NetworkConnections';
import {
  createSceneEnvironment,
  type SceneEnvironmentHandle,
} from './SceneEnvironment';

export interface GrowthNetworkControllerOptions {
  container: HTMLElement;
  initialProgress: number;
  reducedMotion: boolean;
  onNodeSelect?: (nodeId: GrowthNodeId) => void;
  onNodeHover?: (nodeId: GrowthNodeId | null) => void;
  onContextLost?: () => void;
}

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

function accentHexForNode(id: GrowthNodeId | null, progress: number): number {
  if (progress >= 0.91) return GROWTH_COLORS.cyanHex;
  if (!id) return GROWTH_COLORS.blueHex;
  const accent = GROWTH_NODE_MAP[id].accent;
  if (accent === 'cyan') return GROWTH_COLORS.cyanHex;
  if (accent === 'spark') return GROWTH_COLORS.sparkHex;
  if (accent === 'violet') return GROWTH_COLORS.violetHex;
  return GROWTH_COLORS.blueHex;
}

/**
 * Production Three.js engine controller for the NOORATEAM 3D Business Growth Network.
 * Handles WebGL lifecycle, software-GL pacing, off-screen/visibility pausing,
 * deterministic scroll-driven state, pointer inspection, and full GPU disposal.
 */
export class GrowthNetworkController {
  private readonly container: HTMLElement;
  private readonly isSoftwareGl: boolean;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly materials: GrowthMaterialLibrary;
  private readonly environment: SceneEnvironmentHandle;
  private readonly connections: NetworkConnectionsHandle;
  private readonly cameraController: CameraControllerHandle;
  private readonly nodes: GrowthNodeRuntime[] = [];
  private readonly nodePositions = new Map<GrowthNodeId, THREE.Vector3>();
  private readonly hitProxies: THREE.Mesh[] = [];
  private readonly sharedHitGeo: THREE.SphereGeometry;
  private readonly sharedHitMat: THREE.MeshBasicMaterial;
  private readonly sharedHaloGeo: THREE.TorusGeometry;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2(0, 0);
  private readonly focusTarget = new THREE.Vector3(0, 0, 0);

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

  constructor(options: GrowthNetworkControllerOptions) {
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
    this.camera = new THREE.PerspectiveCamera(this.preset.fov, width / height, 0.1, 80);

    // Layer 1 exclusively holds invisible proxy hit spheres for fast raycasting
    this.raycaster.layers.set(1);

    this.materials = createGrowthMaterialLibrary(this.isSoftwareGl);
    this.environment = createSceneEnvironment(this.scene, this.renderer, this.preset);
    this.cameraController = createCameraController(this.camera);

    this.sharedHitGeo = new THREE.SphereGeometry(0.86, 12, 10);
    this.sharedHitMat = new THREE.MeshBasicMaterial({ visible: false });
    this.sharedHaloGeo = new THREE.TorusGeometry(0.84, 0.011, 10, 56);

    const nodesGroup = new THREE.Group();
    nodesGroup.name = 'growth-nodes-root';

    for (let i = 0; i < GROWTH_NODES.length; i++) {
      const cfg = GROWTH_NODES[i];
      const runtime = createGrowthNode(
        cfg,
        this.materials,
        this.sharedHitGeo,
        this.sharedHitMat,
        this.sharedHaloGeo,
      );
      this.nodes.push(runtime);
      this.nodePositions.set(cfg.id, runtime.currentPosition);
      this.hitProxies.push(runtime.hitProxy);
      nodesGroup.add(runtime.root);
    }
    this.scene.add(nodesGroup);

    this.connections = createNetworkConnections();
    this.scene.add(this.connections.group);

    // Establish initial deterministic frame immediately
    this.cameraController.snapToProgress(this.renderedProgress, this.preset);
    this.stepScene(0);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Observers and listeners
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
      this.camera.fov = this.preset.fov;
      this.environment.updatePreset(this.preset);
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

    // Throttle raycasting to ~20Hz so pointer movement never causes frame drops
    const now = performance.now();
    if (now - this.lastRaycastTime < 50) return;
    this.lastRaycastTime = now;

    this.pointerNdc.set(this.pointerNormX, this.pointerNormY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitProxies, false);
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
    const hits = this.raycaster.intersectObjects(this.hitProxies, false);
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

    // Smoothly track target scroll progress without drift (exact deterministic convergence)
    if (this.reducedMotion || dt === 0) {
      this.renderedProgress = this.targetProgress;
    } else {
      const diff = this.targetProgress - this.renderedProgress;
      if (Math.abs(diff) < 0.00025) {
        this.renderedProgress = this.targetProgress;
      } else {
        const smoothAlpha = 1 - Math.exp(-12 * dt);
        this.renderedProgress += diff * smoothAlpha;
      }
    }

    if (!this.reducedMotion) {
      this.elapsedSeconds += dt;
    }

    const pointerAlpha = 1 - Math.exp(-5 * dt);
    this.smoothedPointerX += (this.pointerNormX - this.smoothedPointerX) * pointerAlpha;
    this.smoothedPointerY += (this.pointerNormY - this.smoothedPointerY) * pointerAlpha;

    const stage = getActiveContentStage(this.renderedProgress);
    const activeNodeId: GrowthNodeId | null =
      stage.mode === 'node' && stage.nodeIndex >= 0 ? GROWTH_NODES[stage.nodeIndex].id : null;

    for (let i = 0; i < this.nodes.length; i++) {
      const node = this.nodes[i];
      const isActive = activeNodeId === node.id;
      const isHovered = this.hoveredNodeId === node.id;
      node.update(
        this.renderedProgress,
        this.elapsedSeconds,
        isActive,
        isHovered,
        this.preset,
        this.reducedMotion,
      );
    }

    // Update selective active point light target
    if (this.hoveredNodeId) {
      const p = this.nodePositions.get(this.hoveredNodeId);
      if (p) this.focusTarget.copy(p);
    } else if (activeNodeId) {
      const p = this.nodePositions.get(activeNodeId);
      if (p) this.focusTarget.copy(p);
    } else {
      this.focusTarget.set(0, 0.15, 0.35);
    }

    this.connections.update(
      this.nodePositions,
      this.renderedProgress,
      this.hoveredNodeId ?? activeNodeId,
      this.elapsedSeconds,
      this.reducedMotion,
      this.preset.targetSpreadX,
      this.preset.targetSpreadY,
      this.preset.targetSpreadZ,
    );

    this.environment.update(
      this.elapsedSeconds,
      this.renderedProgress,
      this.focusTarget,
      accentHexForNode(this.hoveredNodeId ?? activeNodeId, this.renderedProgress),
      this.reducedMotion,
    );

    this.cameraController.update(
      this.renderedProgress,
      dt,
      this.smoothedPointerX,
      this.smoothedPointerY,
      this.preset,
      this.reducedMotion,
    );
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

    for (let i = 0; i < this.nodes.length; i++) {
      this.nodes[i].dispose();
    }
    this.nodes.length = 0;
    this.hitProxies.length = 0;
    this.nodePositions.clear();

    this.sharedHitGeo.dispose();
    this.sharedHitMat.dispose();
    this.sharedHaloGeo.dispose();

    this.connections.dispose();
    this.environment.dispose();
    this.materials.dispose();
    this.renderer.dispose();

    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
