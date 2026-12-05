'use client';

import { Award } from 'lucide-react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { uiClasses } from '@/styles/uiClasses';
import type { RecognitionItem } from '@/types/portfolio';
import { cn } from '@/utils/cn';
import { LiveWrittenLine } from '../LiveWrittenLine';
import { PageRevealBlock } from '../PageRevealBlock';

interface RecognitionCardProps {
  item: RecognitionItem;
  /** 1-based position shown as the card's award number. */
  position: number;
  revealIndex: number;
  instant: boolean;
  onComplete: () => void;
}

/**
 * Award tile: icon badge, numbered tag, bold title and a typed description
 * whose footprint is reserved up-front so the grid never jumps while typing.
 */
export function RecognitionCard({
  item,
  position,
  revealIndex,
  instant,
  onComplete,
}: RecognitionCardProps) {
  return (
    <PageRevealBlock
      index={revealIndex}
      instant={instant}
      hoverLift
      className={cn(
        uiClasses.bookCard,
        'relative flex flex-col gap-2 overflow-hidden p-3'
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full"
        style={{
          background:
            'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)',
        }}
      />

      <div className="relative flex items-center justify-between">
        <span className={cn(uiClasses.iconBadge, 'h-8 w-8')}>
          <Award className="h-4 w-4" />
        </span>
        <span className="font-mono text-[9px] tracking-widest text-text-muted uppercase">
          Award {String(position).padStart(2, '0')}
        </span>
      </div>

      <p className="relative text-[13px] font-semibold leading-snug text-text-primary">
        {item.title}
      </p>

      <p className="relative text-[11.5px] leading-relaxed text-text-muted">
        <LiveWrittenLine
          text={item.description}
          visible
          instant={instant}
          reserveSpace
          charsPerSec={ANIMATION_TIMINGS.BOOK_BODY_CPS}
          onComplete={onComplete}
        />
      </p>
    </PageRevealBlock>
  );
}
