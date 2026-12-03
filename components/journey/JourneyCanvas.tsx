'use client';

import { useEffect, useRef, useState } from 'react';
import {
  GROWTH_NODES,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import { JourneyController, type ProjectedStageMarker } from './JourneyController';
import { ACCENT_STYLES } from './stage-icons';
import StageVisualIcon from './StageVisualIcon';

interface JourneyCanvasProps {
  progressRef: React.RefObject<number>;
  reducedMotion: boolean;
  onControllerReady?: (controller: JourneyController | null) => void;
  onNodeSelect?: (nodeId: GrowthNodeId) => void;
  onNodeHover?: (nodeId: GrowthNodeId | null) => void;
  onMarkersProject?: (markers: readonly ProjectedStageMarker[], viewportWidth: number) => void;
}

function checkWebGLSupport(): boolean {
  if (typeof document === 'undefined') return true;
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

export default function JourneyCanvas({
  progressRef,
  reducedMotion,
  onControllerReady,
  onNodeSelect,
  onNodeHover,
  onMarkersProject,
}: JourneyCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<JourneyController | null>(null);
  const callbacksRef = useRef({
    onControllerReady,
    onNodeSelect,
    onNodeHover,
    onMarkersProject,
  });
  const [fallbackActive, setFallbackActive] = useState<boolean>(() => !checkWebGLSupport());

  useEffect(() => {
    callbacksRef.current = {
      onControllerReady,
      onNodeSelect,
      onNodeHover,
      onMarkersProject,
    };
  }, [onControllerReady, onNodeSelect, onNodeHover, onMarkersProject]);

  useEffect(() => {
    if (fallbackActive) return;
    const container = mountRef.current;
    if (!container) return;

    let controller: JourneyController | null = null;
    try {
      controller = new JourneyController({
        container,
        initialProgress: progressRef.current ?? 0,
        reducedMotion,
        onNodeSelect: (id) => callbacksRef.current.onNodeSelect?.(id),
        onNodeHover: (id) => callbacksRef.current.onNodeHover?.(id),
        onMarkersProject: (markers, vw) => callbacksRef.current.onMarkersProject?.(markers, vw),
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
    // Initialize renderer once on mount; progress and motion updates flow via controller methods
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallbackActive]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#070B18]">
      {/* Soft deep atmospheric radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 74% 62% at 50% 44%, rgba(24, 38, 82, 0.56) 0%, rgba(11, 17, 38, 0.28) 58%, rgba(7, 11, 24, 0) 100%)',
        }}
      />

      {/* Isolated empty mount node for WebGLRenderer */}
      <div
        ref={mountRef}
        className="relative h-full w-full"
        role="img"
        aria-label="تجربه سه‌بعدی تعاملی از مسیر ریبون نوری رشد کسب‌وکار در نوراتیم در هفت ایستگاه متصل تا اکوسیستم یکپارچه"
      />

      {/* Graceful Soft Dark fallback when WebGL is unavailable */}
      {fallbackActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#070B18] p-6">
          <div className="soft-dark-panel w-full max-w-3xl p-6 sm:p-8">
            <p className="font-mono text-xs tracking-wider text-[#A78BFA]" dir="ltr">
              NOORATEAM · GROWTH ARCHITECTURE
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#F8FAFC]">
              هفت مرحلهٔ مسیر رشد یکپارچه کسب‌وکار
            </h2>
            <p className="mt-2 text-sm leading-7 text-[#A8B3C7]">
              نمایشگر WebGL در این مرورگر در دسترس نیست. مراحل کامل مسیر رشد نوراتیم را در ادامه
              مشاهده کنید.
            </p>
            <ol className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {GROWTH_NODES.map((node) => {
                const accent = ACCENT_STYLES[node.accent];
                return (
                  <li
                    key={node.id}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.1] bg-[#0B1228]/90 p-4"
                  >
                    <StageVisualIcon nodeId={node.id} size="sm" />
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className={`font-mono ${accent.text}`} dir="ltr">
                          {node.stageNumber}
                        </span>
                        <span className="font-semibold text-[#F8FAFC]">{node.faName}</span>
                      </div>
                      <p className="mt-1 text-xs leading-6 text-[#B8C4D8]">{node.headline}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
