'use client';

import { useEffect, useRef, useState } from 'react';
import type { GrowthNodeId } from './config/growth-nodes';
import { GROWTH_NODES } from './config/growth-nodes';
import { GrowthNetworkController } from './GrowthNetworkController';

interface GrowthNetworkCanvasProps {
  progressRef: React.RefObject<number>;
  reducedMotion: boolean;
  onControllerReady?: (controller: GrowthNetworkController | null) => void;
  onNodeSelect?: (nodeId: GrowthNodeId) => void;
  onNodeHover?: (nodeId: GrowthNodeId | null) => void;
}

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (gl) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export default function GrowthNetworkCanvas({
  progressRef,
  reducedMotion,
  onControllerReady,
  onNodeSelect,
  onNodeHover,
}: GrowthNetworkCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<GrowthNetworkController | null>(null);
  const callbacksRef = useRef({ onControllerReady, onNodeSelect, onNodeHover });
  const [fallbackActive, setFallbackActive] = useState<boolean>(() =>
    typeof document === 'undefined' ? false : !isWebGLSupported(),
  );

  useEffect(() => {
    callbacksRef.current = { onControllerReady, onNodeSelect, onNodeHover };
  }, [onControllerReady, onNodeSelect, onNodeHover]);

  // Mount Three.js WebGL renderer once inside an isolated ref container
  useEffect(() => {
    if (fallbackActive) return;
    const container = mountRef.current;
    if (!container) return;

    let controller: GrowthNetworkController | null = null;
    try {
      controller = new GrowthNetworkController({
        container,
        initialProgress: progressRef.current ?? 0,
        reducedMotion,
        onNodeSelect: (id) => callbacksRef.current.onNodeSelect?.(id),
        onNodeHover: (id) => callbacksRef.current.onNodeHover?.(id),
        onContextLost: () => setFallbackActive(true),
      });
      controllerRef.current = controller;
      callbacksRef.current.onControllerReady?.(controller);
    } catch {
      queueMicrotask(() => setFallbackActive(true));
    }

    return () => {
      callbacksRef.current.onControllerReady?.(null);
      if (controller) {
        controller.dispose();
        controller = null;
      }
      controllerRef.current = null;
    };
    // Intentionally initialize renderer once on mount; dynamic updates flow through controller methods
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallbackActive]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0B1120]">
      {/* Subtle architectural radial atmosphere behind canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 48%, rgba(27, 38, 64, 0.68) 0%, rgba(19, 28, 49, 0.36) 55%, rgba(11, 17, 32, 0) 100%)',
        }}
      />

      {/* Dedicated empty mount node for WebGLRenderer */}
      <div
        ref={mountRef}
        className="relative h-full w-full"
        role="img"
        aria-label="Interactive three-dimensional visualization of NOORATEAM's seven interconnected business growth pillars: Foundation, Presence, Connection, Conversion, Optimization, Expansion, and Intelligence."
      />

      {/* Graceful fallback if WebGL is unavailable or context is lost */}
      {fallbackActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B1120] p-6">
          <div className="w-full max-w-3xl rounded-xl border border-[#2A3856] bg-[#131C31] p-6 sm:p-8">
            <p className="font-mono text-xs tracking-wider text-[#22C7E5]">
              NOORATEAM GROWTH ARCHITECTURE
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#F1F5F9]">
              Seven Connected Pillars of Sustainable Growth
            </h2>
            <p className="mt-2 text-sm text-[#CBD5E1]">
              Interactive WebGL rendering is unavailable on this device. Explore the seven
              interconnected stages of the NOORATEAM growth system below.
            </p>
            <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {GROWTH_NODES.map((node) => (
                <li
                  key={node.id}
                  className="rounded-lg border border-[#2A3856] bg-[#0B1120]/80 px-4 py-3"
                >
                  <div className="font-mono text-xs text-[#6B8EFF]">
                    {node.stageNumber} / {node.name}
                  </div>
                  <p className="mt-1 text-sm text-[#F1F5F9]">{node.headline}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
