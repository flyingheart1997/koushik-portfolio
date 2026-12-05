'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { cn } from '@/utils/cn';

interface PageRevealBlockProps {
  children: ReactNode;
  index?: number;
  instant?: boolean;
  hoverLift?: boolean;
  className?: string;
}

/**
 * Provides editorial staggered entrance and subtle hover elevation on book cards
 * and list items so finished portfolio pages remain lively on every turn.
 */
export function PageRevealBlock({
  children,
  index = 0,
  instant = false,
  hoverLift = false,
  className,
}: PageRevealBlockProps) {
  return (
    <motion.div
      initial={instant ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hoverLift ? { y: -1.5 } : undefined}
      transition={{
        duration: ANIMATION_TIMINGS.BOOK_REVEAL_DURATION_SEC,
        delay: instant
          ? 0
          : Math.min(
              ANIMATION_TIMINGS.BOOK_REVEAL_MAX_DELAY_SEC,
              index * ANIMATION_TIMINGS.BOOK_REVEAL_STAGGER_SEC
            ),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
