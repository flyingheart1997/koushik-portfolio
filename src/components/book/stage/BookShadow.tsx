'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import { CLOSED_SHIFT_PERCENT } from '@/config/bookStageConstants';
import { shiftToTranslateX } from './shiftToTranslateX';

/**
 * Drop shadow under the book. It is flat (outside the 3D plane, where a
 * box-shadow flickers while a leaf turns) and made of three fixed layers that
 * cross-fade with the book's slide: the full spread, and the single page of a
 * closed front or back cover. Every value comes from `shift`, so the shadow can
 * never disagree with which pages are actually on screen.
 */
export function BookShadow({ shift }: { shift: MotionValue<number> }) {
  const x = useTransform(shift, shiftToTranslateX);
  const spreadOpacity = useTransform(
    shift,
    (v) => 1 - Math.abs(v) / CLOSED_SHIFT_PERCENT
  );
  const frontCoverOpacity = useTransform(shift, (v) =>
    v < 0 ? -v / CLOSED_SHIFT_PERCENT : 0
  );
  const backCoverOpacity = useTransform(shift, (v) =>
    v > 0 ? v / CLOSED_SHIFT_PERCENT : 0
  );

  return (
    <motion.div
      aria-hidden
      style={{ x }}
      className="pointer-events-none absolute inset-0"
    >
      <motion.div
        style={{ opacity: spreadOpacity }}
        className="absolute inset-0 rounded-2xl shadow-[0_28px_72px_rgba(0,0,0,0.68)]"
      />
      <motion.div
        style={{ opacity: frontCoverOpacity }}
        className="absolute inset-y-0 right-0 w-1/2 rounded-r-2xl shadow-[0_28px_72px_rgba(0,0,0,0.68)]"
      />
      <motion.div
        style={{ opacity: backCoverOpacity }}
        className="absolute inset-y-0 left-0 w-1/2 rounded-l-2xl shadow-[0_28px_72px_rgba(0,0,0,0.68)]"
      />
    </motion.div>
  );
}
