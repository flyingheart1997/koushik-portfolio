'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { spreadDotLabel } from '@/utils/spreadModel';

interface BookNavStripProps {
  currentSpread: number;
  maxSpread: number;
  onSelect: (spread: number) => void;
}

const ARROW_BUTTON_CLASS =
  'inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface/90 text-text-primary transition-colors hover:border-border-accent disabled:opacity-30 cursor-pointer';

/** Previous / next arrows and one dot per reachable spread. */
export function BookNavStrip({
  currentSpread,
  maxSpread,
  onSelect,
}: BookNavStripProps) {
  return (
    <div className="pointer-events-auto flex items-center justify-center gap-3 text-xs text-text-muted">
      <button
        type="button"
        disabled={currentSpread <= 0}
        onClick={() => onSelect(currentSpread - 1)}
        aria-label="Previous page"
        className={ARROW_BUTTON_CLASS}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-1.5">
        {Array.from({ length: maxSpread + 1 }, (_, spread) => (
          <button
            key={spread}
            type="button"
            onClick={() => onSelect(spread)}
            aria-label={spreadDotLabel(spread)}
            className={cn(
              'h-2 rounded-full transition-all cursor-pointer',
              currentSpread === spread
                ? 'w-6 bg-accent'
                : 'w-2 bg-border-subtle hover:bg-text-muted'
            )}
          />
        ))}
      </div>

      <button
        type="button"
        disabled={currentSpread >= maxSpread}
        onClick={() => onSelect(currentSpread + 1)}
        aria-label="Next page"
        className={ARROW_BUTTON_CLASS}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
