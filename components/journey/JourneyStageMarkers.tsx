'use client';

import { useImperativeHandle, useRef, type Ref } from 'react';
import {
  GROWTH_NODES,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import type { ProjectedStageMarker } from './JourneyController';
import { ACCENT_STYLES } from './stage-icons';
import StageVisualIcon from './StageVisualIcon';

export interface JourneyStageMarkersHandle {
  updateMarkers(markers: readonly ProjectedStageMarker[], viewportWidth: number): void;
}

interface JourneyStageMarkersProps {
  markersRef: Ref<JourneyStageMarkersHandle>;
  activeNodeId: GrowthNodeId | null;
  hoveredNodeId: GrowthNodeId | null;
  onSelectNode: (nodeId: GrowthNodeId) => void;
  onHoverNode: (nodeId: GrowthNodeId | null) => void;
}

/**
 * Real-time 3D-to-2D spatially synced floating stage markers.
 * - Approaching/distant stages appear as compact minimal title + icon pills.
 * - Arriving at the active stage smoothly reveals its headline and concise
 *   description directly alongside its title beside the 3D luminous station,
 *   keeping the central neon pathway completely unobstructed.
 */
export default function JourneyStageMarkers({
  markersRef,
  activeNodeId,
  hoveredNodeId,
  onSelectNode,
  onHoverNode,
}: JourneyStageMarkersProps) {
  const itemRefs = useRef<Partial<Record<GrowthNodeId, HTMLButtonElement | null>>>({});

  useImperativeHandle(
    markersRef,
    () => ({
      updateMarkers(markers, viewportWidth) {
        const isMobile = viewportWidth < 768;

        let allowedSet: Set<GrowthNodeId> | null = null;
        if (isMobile) {
          const candidates = markers
            .filter((m) => m.visible)
            .sort((a, b) => {
              if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
              if (a.isHovered !== b.isHovered) return a.isHovered ? -1 : 1;
              return a.distance - b.distance;
            })
            .slice(0, 3);
          allowedSet = new Set(candidates.map((c) => c.nodeId));
        }

        for (let i = 0; i < markers.length; i++) {
          const m = markers[i];
          const el = itemRefs.current[m.nodeId];
          if (!el) continue;

          const show = m.visible && (!allowedSet || allowedSet.has(m.nodeId));
          if (!show) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            continue;
          }

          el.style.transform = `translate3d(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${m.scale.toFixed(3)})`;
          el.style.opacity = m.opacity.toFixed(3);
          el.style.zIndex = String(m.zIndex);
          el.style.pointerEvents = m.opacity > 0.25 ? 'auto' : 'none';
        }
      },
    }),
    [],
  );

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[8] overflow-hidden"
      aria-label="نشانگرهای شناور مراحل مسیر رشد"
    >
      {GROWTH_NODES.map((node) => {
        const accent = ACCENT_STYLES[node.accent];
        const isActive = activeNodeId === node.id;
        const isHovered = hoveredNodeId === node.id;
        const isHighlighted = isActive || isHovered;

        return (
          <button
            key={node.id}
            ref={(el) => {
              itemRefs.current[node.id] = el;
            }}
            type="button"
            onClick={() => onSelectNode(node.id)}
            onMouseEnter={() => onHoverNode(node.id)}
            onMouseLeave={() => onHoverNode(null)}
            onFocus={() => onHoverNode(node.id)}
            onBlur={() => onHoverNode(null)}
            aria-label={`حرکت به ایستگاه ${node.stageNumber}: ${node.faName}`}
            aria-current={isActive ? 'step' : undefined}
            style={{
              opacity: 0,
              pointerEvents: 'none',
              transform: 'translate3d(-999px, -999px, 0)',
            }}
            className="group absolute left-0 top-0 flex flex-col items-center will-change-transform focus-visible:outline-none cursor-pointer"
          >
            {/* Stage Card: Unified Soft Dark pill when inactive; expands cleanly with inline description when active */}
            <div
              className={`rounded-2xl border text-right transition-all duration-300 ${
                isActive
                  ? `w-[256px] sm:w-[292px] ${accent.activeBorder} bg-gradient-to-b from-[#101938]/95 to-[#080F24]/96 px-3.5 py-3 ${accent.glowShadow}`
                  : isHovered
                    ? `${accent.activeBorder} bg-gradient-to-b from-[#111B3C]/95 to-[#091128]/96 px-3 py-2 ${accent.glowShadow}`
                    : `${accent.border} bg-gradient-to-b from-[#0E1734]/90 to-[#080E22]/92 px-3 py-1.5 shadow-[0_10px_28px_-14px_rgba(2,6,20,0.85),0_0_16px_-10px_rgba(139,92,246,0.28),inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-white/[0.28]`
              }`}
            >
              {/* Header Row: Visual Icon/Artwork + Number + Stage Title */}
              <div className="flex items-center gap-2.5">
                <StageVisualIcon nodeId={node.id} size={isActive ? 'md' : 'sm'} />

                <div className="min-w-0 flex-1 leading-none">
                  <div className="flex items-center gap-1.5">
                    <span
                      dir="ltr"
                      className={`font-mono text-[10px] font-semibold tabular-nums tracking-wider ${accent.text}`}
                    >
                      {node.stageNumber}
                    </span>
                    <span className="whitespace-nowrap text-xs font-semibold text-[#F8FAFC] sm:text-[13px]">
                      {node.faName}
                    </span>
                  </div>
                  {isActive && (
                    <span
                      dir="ltr"
                      className="mt-1 block font-mono text-[9px] tracking-[0.14em] text-[#64748B]"
                    >
                      {node.name}
                    </span>
                  )}
                </div>
              </div>

              {/* Inline Stage Description shown right alongside the title when arriving at this station */}
              {isActive && (
                <div className="mt-2.5 border-t border-white/[0.08] pt-2.5">
                  <p className="font-display text-xs font-semibold leading-5 text-[#F8FAFC] sm:text-[13px]">
                    {node.headline}
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-[#A8B3C7] sm:text-xs">
                    {node.concept}
                  </p>
                </div>
              )}
            </div>

            {/* Minimal Neon Connector Stem + Pinpoint linking directly to the 3D orbital station */}
            <span
              aria-hidden="true"
              className={`w-[1.5px] transition-all duration-300 ${
                isActive ? 'h-5 opacity-95' : isHighlighted ? 'h-4 opacity-80' : 'h-3 opacity-45'
              }`}
              style={{
                background: `linear-gradient(to bottom, ${accent.hex}, rgba(255,255,255,0.12))`,
              }}
            />
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full border border-white/70 transition-transform ${
                accent.dotBg
              } ${isHighlighted ? 'scale-115' : 'scale-90 opacity-75'}`}
            />
          </button>
        );
      })}
    </div>
  );
}
