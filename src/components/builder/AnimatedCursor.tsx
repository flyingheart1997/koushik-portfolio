'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import type { CursorPhase } from '@/store/useBuilderStore';

interface AnimatedCursorProps {
  phase: CursorPhase;
}

/**
 * Smoothly enters from outside the prompt button, glides directly onto it,
 * and triggers a crisp click-press + ripple animation.
 */
export function AnimatedCursor({ phase }: AnimatedCursorProps) {
  return (
    <AnimatePresence>
      {phase !== 'hidden' && (
        <motion.div
          key="animated-cursor"
          initial={{ x: 140, y: 100, opacity: 0, scale: 1 }}
          animate={
            phase === 'clicking'
              ? { x: 2, y: 2, opacity: 1, scale: 0.84 }
              : { x: 2, y: 2, opacity: 1, scale: 1 }
          }
          exit={{ opacity: 0, scale: 0.8 }}
          transition={
            phase === 'clicking'
              ? { duration: 0.16, ease: 'easeOut' }
              : {
                  duration: ANIMATION_TIMINGS.CURSOR_GLIDE_SEC,
                  ease: [0.22, 1, 0.36, 1],
                }
          }
          className="pointer-events-none absolute top-1/2 left-1/2 z-30"
        >
          {phase === 'clicking' && (
            <motion.span
              initial={{ scale: 0.4, opacity: 0.9 }}
              animate={{ scale: 2.3, opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="absolute -top-3 -left-3 h-7 w-7 rounded-full border-2 border-accent"
            />
          )}

          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
          >
            <path
              d="M4.5 3.5L19.5 11.2L12.6 13.3L9.8 20L4.5 3.5Z"
              fill="#FFFFFF"
              stroke="#0A0F14"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
