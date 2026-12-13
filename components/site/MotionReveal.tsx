'use client';

import { m, useReducedMotion, type Variants } from 'motion/react';

export const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const REVEAL_VIEWPORT = {
  once: true,
  amount: 'some' as const,
  margin: '0px 0px -24px 0px',
};

type RevealTag = 'div' | 'section' | 'article' | 'aside' | 'figure' | 'li';
type StaggerContainerTag = 'div' | 'ol' | 'ul' | 'dl';
type StaggerItemTag = 'div' | 'li' | 'article';

interface MotionRevealProps {
  children: React.ReactNode;
  className?: string;
  as?: RevealTag;
  delay?: number;
  duration?: number;
  y?: number;
  immediate?: boolean;
  id?: string;
}

const REVEAL_TAGS = {
  div: m.div,
  section: m.section,
  article: m.article,
  aside: m.aside,
  figure: m.figure,
  li: m.li,
} as const;

export function MotionReveal({
  children,
  className,
  as = 'div',
  delay = 0,
  duration = 0.38,
  y = 10,
  immediate = false,
  id,
}: MotionRevealProps) {
  const prefersReduced = useReducedMotion();
  const Component = REVEAL_TAGS[as];

  const hidden = prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y };
  const visible = { opacity: 1, y: 0 };
  const transition = prefersReduced
    ? { duration: 0 }
    : { duration, delay, ease: EDITORIAL_EASE };

  if (immediate) {
    return (
      <Component
        id={id}
        className={className}
        initial={hidden}
        animate={visible}
        transition={transition}
      >
        {children}
      </Component>
    );
  }

  return (
    <Component
      id={id}
      className={className}
      initial={hidden}
      whileInView={visible}
      viewport={REVEAL_VIEWPORT}
      transition={transition}
    >
      {children}
    </Component>
  );
}

interface MotionStaggerProps {
  children: React.ReactNode;
  className?: string;
  as?: StaggerContainerTag;
  stagger?: number;
  delayChildren?: number;
  immediate?: boolean;
}

const STAGGER_CONTAINERS = {
  div: m.div,
  ol: m.ol,
  ul: m.ul,
  dl: m.dl,
} as const;

export function MotionStagger({
  children,
  className,
  as = 'div',
  stagger = 0.045,
  delayChildren = 0.02,
  immediate = false,
}: MotionStaggerProps) {
  const prefersReduced = useReducedMotion();
  const Component = STAGGER_CONTAINERS[as];

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: prefersReduced
        ? { staggerChildren: 0, delayChildren: 0 }
        : { staggerChildren: stagger, delayChildren },
    },
  };

  if (immediate) {
    return (
      <Component
        className={className}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {children}
      </Component>
    );
  }

  return (
    <Component
      className={className}
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={REVEAL_VIEWPORT}
    >
      {children}
    </Component>
  );
}

interface MotionStaggerItemProps {
  children: React.ReactNode;
  className?: string;
  as?: StaggerItemTag;
  y?: number;
  duration?: number;
  id?: string;
}

const STAGGER_ITEMS = {
  div: m.div,
  li: m.li,
  article: m.article,
} as const;

export function MotionStaggerItem({
  children,
  className,
  as = 'div',
  y = 10,
  duration = 0.36,
  id,
}: MotionStaggerItemProps) {
  const prefersReduced = useReducedMotion();
  const Component = STAGGER_ITEMS[as];

  const itemVariants: Variants = {
    hidden: prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y },
    visible: {
      opacity: 1,
      y: 0,
      transition: prefersReduced
        ? { duration: 0 }
        : { duration, ease: EDITORIAL_EASE },
    },
  };

  return (
    <Component id={id} className={className} variants={itemVariants}>
      {children}
    </Component>
  );
}
