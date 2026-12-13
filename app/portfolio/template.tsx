'use client';

import { m, useReducedMotion } from 'motion/react';
import { EDITORIAL_EASE } from '@/components/site/MotionReveal';

interface PortfolioTemplateProps {
  children: React.ReactNode;
}

/**
 * Remounts on every navigation between /portfolio and /portfolio/[slug] routes,
 * delivering a crisp compositor-only page entrance without touching fixed header elements.
 */
export default function PortfolioTemplate({ children }: PortfolioTemplateProps) {
  const prefersReduced = useReducedMotion();

  return (
    <m.div
      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : { duration: 0.32, ease: EDITORIAL_EASE }
      }
    >
      {children}
    </m.div>
  );
}
