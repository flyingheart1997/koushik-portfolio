'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import { CLOSED_SHIFT_PERCENT } from '@/config/bookStageConstants';
import { shiftToTranslateX } from './shiftToTranslateX';

/**
 * Centre crease and gutter shading. A flat overlay above the 3D plane rather
 * than a plane inside it: a lifted plane intersects the turning leaf mid-turn,
 * and the crossing shows up as flicker. It fades out as the book closes.
 */
export function BookGutter({ shift }: { shift: MotionValue<number> }) {
  const x = useTransform(shift, shiftToTranslateX);
  const opacity = useTransform(
    shift,
    (v) => 1 - Math.abs(v) / CLOSED_SHIFT_PERCENT
  );

  return (
    <motion.div
      aria-hidden
      style={{ x }}
      className="pointer-events-none absolute inset-0 z-40"
    >
      <motion.div
        style={{ opacity }}
        className="absolute top-0 bottom-0 left-1/2 flex w-14 -translate-x-1/2 items-stretch"
      >
        <div className="flex-1 bg-linear-to-r from-transparent via-white/2.5 to-black/35" />
        <div className="w-px bg-black/75" />
        <div className="flex-1 bg-linear-to-l from-transparent via-white/2.5 to-black/35" />
      </motion.div>
    </motion.div>
  );
}
