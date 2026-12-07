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
        'relative flex flex-col gap-1.5 overflow-hidden p-2.5 sm:p-3'
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-accent/70 via-accent/25 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full"
        style={{
          background:
            'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)',
        }}
      />

      <div className="relative flex items-center justify-between">
        <span className={cn(uiClasses.iconBadge, 'h-7 w-7')}>
          <Award className="h-3.5 w-3.5" />
        </span>
        <span className="rounded-full border border-border-accent/35 bg-accent/10 px-2 py-0.5 font-mono text-[8.5px] tracking-widest text-accent uppercase">
          Award {String(position).padStart(2, '0')}
        </span>
      </div>

      <p className="relative text-xs font-semibold leading-snug text-text-primary">
        {item.title}
      </p>

      <p className="relative text-[11px] leading-relaxed text-text-muted">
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
