'use client';

import { useId } from 'react';
import { motion } from 'framer-motion';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import type { ParsedCgpa } from '@/utils/educationHelpers';

const RING_SIZE = 52;
const RING_STROKE = 4;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CENTER = RING_SIZE / 2;

interface CgpaRingProps {
  /** Parsed score; when null the raw text is shown without a ring. */
  cgpa: ParsedCgpa | null;
  rawText: string;
  /** Whether the ring has been revealed (it fills in when this turns true). */
  visible: boolean;
  instant: boolean;
}

/** CGPA as a circular gauge: gradient arc filled to score / max, score in the middle. */
export function CgpaRing({ cgpa, rawText, visible, instant }: CgpaRingProps) {
  const gradientId = useId();
  const ratio = cgpa ? Math.min(1, cgpa.score / cgpa.max) : 0;

  return (
    <div className="flex shrink-0 items-center gap-2.5">
      <div
        className="relative"
        style={{ width: RING_SIZE, height: RING_SIZE }}
        role="img"
        aria-label={`CGPA ${cgpa ? `${cgpa.score.toFixed(1)} out of ${cgpa.max.toFixed(1)}` : rawText}`}
      >
        <svg
          aria-hidden
          width={RING_SIZE}
          height={RING_SIZE}
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          className="-rotate-90"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--accent)" />
              <stop offset="100%" stopColor="var(--accent-secondary)" />
            </linearGradient>
          </defs>
          <circle
            cx={RING_CENTER}
            cy={RING_CENTER}
            r={RING_RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth={RING_STROKE}
            className="text-border-subtle"
          />
          {cgpa && (
            <motion.circle
              cx={RING_CENTER}
              cy={RING_CENTER}
              r={RING_RADIUS}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth={RING_STROKE}
              strokeLinecap="round"
              initial={instant ? false : { pathLength: 0 }}
              animate={{ pathLength: visible ? ratio : 0 }}
              transition={{
                duration: ANIMATION_TIMINGS.BOOK_OPEN_DURATION_SEC,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          )}
        </svg>
        <span className="absolute inset-0 grid place-items-center text-[13px] font-bold text-text-primary tabular-nums">
          {cgpa ? cgpa.score.toFixed(1) : rawText}
        </span>
      </div>

      <div className="flex flex-col font-mono leading-tight">
        <span className="text-[8px] tracking-widest text-text-muted uppercase">
          CGPA
        </span>
        {cgpa && (
          <span className="text-[10px] text-accent">
            of {cgpa.max.toFixed(1)}
          </span>
        )}
      </div>
    </div>
  );
}
