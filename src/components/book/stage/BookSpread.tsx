'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import type { BookView } from '@/hooks/useBookTurn';
import { turnSpan } from '@/utils/bookTurn';
import { hasLeftPage, hasRightPage } from '@/utils/spreadModel';
import { SpreadPage, type PageSide } from '../spreads/SpreadPage';
import { shiftToTranslateX } from './shiftToTranslateX';
import { TurningLeaf } from './TurningLeaf';

interface BookSpreadProps {
  view: BookView;
  angle: MotionValue<number>;
  shift: MotionValue<number>;
  onOpenBook: () => void;
}

const PAGE_SLOT_CLASS: Record<PageSide, string> = {
  left: 'left-0 rounded-l-2xl',
  right: 'right-0 rounded-r-2xl',
};

/**
 * The 3D plane: the two standing pages plus the turning leaf. A page that
 * doesn't exist is simply not rendered, so there is no paper behind it.
 * During a turn the standing pages are the left page of the lower spread and
 * the right page of the higher one (see `bookTurn.ts`).
 */
export function BookSpread({ view, angle, shift, onOpenBook }: BookSpreadProps) {
  const x = useTransform(shift, shiftToTranslateX);
  const { settled, turn } = view;
  const leftSpread = turn ? turnSpan(turn).lo : settled;
  const rightSpread = turn ? turnSpan(turn).hi : settled;

  return (
    <motion.div
      style={{ x, transformStyle: 'preserve-3d' }}
      className="relative h-full w-full"
    >
      {hasLeftPage(leftSpread) && (
        <PageSlot side="left">
          <SpreadPage spread={leftSpread} side="left" onOpenBook={onOpenBook} />
        </PageSlot>
      )}
      {hasRightPage(rightSpread) && (
        <PageSlot side="right">
          <SpreadPage
            spread={rightSpread}
            side="right"
            onOpenBook={onOpenBook}
          />
        </PageSlot>
      )}
      {turn && <TurningLeaf turn={turn} angle={angle} onOpenBook={onOpenBook} />}
    </motion.div>
  );
}

function PageSlot({
  side,
  children,
}: {
  side: PageSide;
  children: React.ReactNode;
}) {
  return (
    <div
      data-book-face="true"
      className={`pointer-events-auto absolute inset-y-0 w-1/2 overflow-hidden ${PAGE_SLOT_CLASS[side]}`}
    >
      {children}
    </div>
  );
}
