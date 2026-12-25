'use client';

import { useImperativeHandle, useRef, type Ref } from 'react';
import {
  GROWTH_NODES,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import { getGrowthNodeCopy, UI_COPY } from '@/lib/i18n';
import type { ProjectedStageMarker } from './JourneyController';
import { ACCENT_STYLES } from './stage-icons';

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
 * Displays only a subtle hairline number + localized title above each 3D sculpture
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
  const lastStateRef = useRef<
    Partial<
      Record<
        GrowthNodeId,
        { show: boolean; transform: string; opacity: string; zIndex: string; pe: string }
      >
    >
  >({});
  const { lang } = useSitePreferences();
  const journeyCopy = UI_COPY[lang].journey;

  useImperativeHandle(
    markersRef,
    () => ({
      updateMarkers(markers, viewportWidth) {
        const isMobile = viewportWidth < 768;

        // Zero-allocation top-2 selection for compact mobile screens
        let mobileBestA: GrowthNodeId | null = null;
        let mobileBestB: GrowthNodeId | null = null;
        if (isMobile) {
          let scoreA = Infinity;
          let scoreB = Infinity;
          for (let i = 0; i < markers.length; i++) {
            const m = markers[i];
            if (!m.visible) continue;
            const rank = (m.isActive ? -2000 : m.isHovered ? -1000 : 0) + m.distance;
            if (rank < scoreA) {
              scoreB = scoreA;
              mobileBestB = mobileBestA;
              scoreA = rank;
              mobileBestA = m.nodeId;
            } else if (rank < scoreB) {
              scoreB = rank;
              mobileBestB = m.nodeId;
            }
          }
        }

        const cache = lastStateRef.current;
        for (let i = 0; i < markers.length; i++) {
          const m = markers[i];
          const el = itemRefs.current[m.nodeId];
          if (!el) continue;

          const show =
            m.visible && (!isMobile || m.nodeId === mobileBestA || m.nodeId === mobileBestB);
          const prev = cache[m.nodeId];

          if (!show) {
            if (!prev || prev.show) {
              el.style.opacity = '0';
              el.style.pointerEvents = 'none';
              el.style.willChange = 'auto';
              cache[m.nodeId] = {
                show: false,
                transform: prev?.transform ?? '',
                opacity: '0',
                zIndex: prev?.zIndex ?? '',
                pe: 'none',
              };
            }
            continue;
          }

          const transform = `translate3d(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${m.scale.toFixed(3)})`;
          const opacity = m.opacity.toFixed(3);
          const zIndex = String(m.zIndex);
          const pe = m.opacity > 0.25 ? 'auto' : 'none';

          if (
            prev &&
            prev.show &&
            prev.transform === transform &&
            prev.opacity === opacity &&
            prev.zIndex === zIndex &&
            prev.pe === pe
          ) {
            continue;
          }

          if (!prev || !prev.show) {
            el.style.willChange = 'transform, opacity';
          }
          if (!prev || prev.transform !== transform) {
            el.style.transform = transform;
          }
          if (!prev || prev.opacity !== opacity) {
            el.style.opacity = opacity;
          }
          if (!prev || prev.zIndex !== zIndex) {
            el.style.zIndex = zIndex;
          }
          if (!prev || prev.pe !== pe) {
            el.style.pointerEvents = pe;
          }
          cache[m.nodeId] = { show: true, transform, opacity, zIndex, pe };
        }
      },
    }),
    [],
  );

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[8] overflow-hidden"
      aria-label={journeyCopy.markersAria}
    >
      {GROWTH_NODES.map((node) => {
        const isActive = activeNodeId === node.id;
        const isHovered = hoveredNodeId === node.id;
        const isHighlighted = isActive || isHovered;
        const nodeCopy = getGrowthNodeCopy(node.id, lang);
        const accentStyle = ACCENT_STYLES[node.accent];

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
            aria-label={`${journeyCopy.moveToStage} ${node.stageNumber}: ${nodeCopy.label}`}
            aria-current={isActive ? 'step' : undefined}
            style={{
              opacity: 0,
              pointerEvents: 'none',
              transform: 'translate3d(-999px, -999px, 0)',
            }}
            className="group absolute left-0 top-0 flex flex-col items-center focus-visible:outline-none cursor-pointer"
          >
            {/* Quiet Minimal Spatial Label */}
            <div
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors duration-150 sm:gap-2 sm:px-3.5 sm:py-1.5 ${
                isHighlighted
                  ? 'border-[#1D40B5] bg-white text-[#0B1222] shadow-md dark:border-[#6B8EFF] dark:bg-[#1B2640]/94 dark:text-[#F1F5F9]'
                  : 'border-[#5E6E85]/85 bg-white/97 text-[#0B1222] shadow-sm hover:border-[#1D40B5] dark:border-[#64748B]/75 dark:bg-[#131C31]/90 dark:text-[#F1F5F9] dark:hover:border-[#6B8EFF]'
              }`}
            >
              <span
                dir="ltr"
                className="font-mono text-[10px] font-semibold tabular-nums text-[#425166] sm:text-xs dark:text-[#94A3B8]"
              >
                {node.stageNumber}
              </span>
              <span className="whitespace-nowrap text-[11px] font-semibold sm:text-[13px]">
                {nodeCopy.label}
              </span>
            </div>

            {/* Subtle Neutral Stem + Semantic Pinpoint */}
            <span
              aria-hidden="true"
              className={`w-px bg-gradient-to-b from-[#475569]/80 to-[#475569]/20 transition-all duration-150 dark:from-[#94A3B8]/50 dark:to-[#94A3B8]/10 ${
                isActive ? 'h-4 opacity-95' : isHighlighted ? 'h-3.5 opacity-80' : 'h-2.5 opacity-55'
              }`}
            />
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full transition-transform duration-150 ${accentStyle.dotBg} ${
                isHighlighted ? 'scale-125 opacity-100' : 'opacity-85'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
