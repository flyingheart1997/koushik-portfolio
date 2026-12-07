'use client';

import { motion, type MotionValue } from 'framer-motion';
import { LEAF_Z_PX } from '@/config/bookStageConstants';
import { turnSpan, type Turn } from '@/utils/bookTurn';
import { PageEdgeShade } from '../PageEdgeShade';
import { SpreadPage } from '../spreads/SpreadPage';

interface TurningLeafProps {
  turn: Turn;
  /** Leaf angle in degrees: 0 lying on the right, -180 turned over onto the left. */
  angle: MotionValue<number>;
  onOpenBook: () => void;
}

const HIDE_BACKFACE = { backfaceVisibility: 'hidden' } as const;

/**
 * The one sheet that is mid-turn. Its front is the right page of the lower
 * spread and its back the left page of the higher one, in either direction.
 * It stays mounted from grab to landing, so releasing a drag never swaps it
 * for a second element.
 */
export function TurningLeaf({ turn, angle, onOpenBook }: TurningLeafProps) {
  const { lo, hi } = turnSpan(turn);

  return (
    <motion.div
      style={{
        rotateY: angle,
        z: LEAF_Z_PX,
        transformStyle: 'preserve-3d',
        transformOrigin: 'left center',
        willChange: 'transform',
      }}
      className="pointer-events-none absolute top-0 right-0 bottom-0 left-1/2 z-30"
    >
      <div
        style={HIDE_BACKFACE}
        className="absolute inset-0 overflow-hidden rounded-r-2xl"
      >
        <SpreadPage spread={lo} side="right" onOpenBook={onOpenBook} />
        <PageEdgeShade edge="left" />
      </div>

      <div
        style={{ ...HIDE_BACKFACE, transform: 'rotateY(180deg)' }}
        className="absolute inset-0 overflow-hidden rounded-l-2xl"
      >
        <SpreadPage spread={hi} side="left" onOpenBook={onOpenBook} />
        <PageEdgeShade edge="right" />
      </div>
    </motion.div>
  );
}
