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
    <div className="relative h-full w-full overflow-hidden bg-[#070B18]">
      {/* Subtle architectural radial atmosphere behind canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 48%, rgba(17, 27, 56, 0.72) 0%, rgba(11, 16, 36, 0.35) 55%, rgba(7, 11, 24, 0) 100%)',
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
        <div className="absolute inset-0 flex items-center justify-center bg-[#070B18] p-6">
          <div className="w-full max-w-3xl rounded-xl border border-[#1E293B] bg-[#0B1024] p-6 sm:p-8">
            <p className="font-mono text-xs tracking-wider text-[#8B5CF6]">
              NOORATEAM GROWTH ARCHITECTURE
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#F8FAFC]">
              Seven Connected Pillars of Sustainable Growth
            </h2>
            <p className="mt-2 text-sm text-[#A8B3C7]">
              Interactive WebGL rendering is unavailable on this device. Explore the seven
              interconnected stages of the NOORATEAM growth system below.
            </p>
            <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {GROWTH_NODES.map((node) => (
                <li
                  key={node.id}
                  className="rounded-lg border border-[#1E293B] bg-[#070B18]/80 px-4 py-3"
                >
                  <div className="font-mono text-xs text-[#3B82F6]">
                    {node.stageNumber} / {node.name}
                  </div>
                  <p className="mt-1 text-sm text-[#F8FAFC]">{node.headline}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
