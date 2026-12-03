'use client';

import { useImperativeHandle, useRef, type Ref } from 'react';
import {
  GROWTH_NODES,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import type { ProjectedStageMarker } from './JourneyController';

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
 * Quiet, minimal 3D-to-2D spatial waypoint pins.
 * Displays only a subtle hairline number + Persian title above each 3D sculpture
 * so the 3D landmark remains the sole visual anchor without duplicating bottom-dock chrome.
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
            .slice(0, 2);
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
      aria-label="نشانگرهای ایستگاه‌های مسیر رشد"
    >
      {GROWTH_NODES.map((node) => {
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
            {/* Quiet Minimal Spatial Label */}
            <div
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors duration-150 ${
                isHighlighted
                  ? 'border-white/30 bg-[#0B1226]/92 text-[#F8FAFC]'
                  : 'border-white/[0.12] bg-[#080E20]/82 text-[#CBD5E1] hover:border-white/25 hover:text-[#F8FAFC]'
              }`}
            >
              <span
                dir="ltr"
                className="font-mono text-[10px] font-medium tabular-nums text-[#94A3B8]"
              >
                {node.stageNumber}
              </span>
              <span className="whitespace-nowrap text-[11px] font-medium">
                {node.faName}
              </span>
            </div>

            {/* Subtle Neutral Stem + Pinpoint */}
            <span
              aria-hidden="true"
              className={`w-px bg-gradient-to-b from-white/35 to-white/5 transition-all duration-150 ${
                isActive ? 'h-4 opacity-90' : isHighlighted ? 'h-3.5 opacity-70' : 'h-2.5 opacity-40'
              }`}
            />
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full transition-transform duration-150 ${
                isHighlighted ? 'scale-125 bg-[#F8FAFC]' : 'bg-white/55'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
