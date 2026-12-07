'use client';

import { useCallback } from 'react';
import {
  BOOK_PERSPECTIVE_PX,
  BOOK_SIZE_CLASS,
  BOOK_SIZE_CLASS_WITH_SIDEBAR,
} from '@/config/bookStageConstants';
import { useBookDragGesture } from '@/hooks/useBookDragGesture';
import { useBookTurn } from '@/hooks/useBookTurn';
import { useIsCompactStage } from '@/hooks/useIsCompactStage';
import { useBuilderStore } from '@/store/useBuilderStore';
import { cn } from '@/utils/cn';
import { BACK_COVER_SPREAD } from '@/utils/spreadModel';
import { BookGutter } from './stage/BookGutter';
import { BookNavStrip } from './stage/BookNavStrip';
import { BookShadow } from './stage/BookShadow';
import { BookSpread } from './stage/BookSpread';

/**
 * The open book: standing pages, one turning leaf, flat shadow layers, and
 * the page navigation strip. Turn state lives in `useBookTurn`, pointer
 * handling in `useBookDragGesture`.
 *
 * Small screens never reach this component at a narrow width: they get the
 * desktop layout scaled inside `ResponsiveStage`.
 */
export function BookStage() {
  const stage = useBuilderStore((state) => state.stage);
  const builtSpreadCount = useBuilderStore((state) => state.builtSpreadCount);
  const activeSpread = useBuilderStore((state) => state.activeSpread);
  // Compact screens show the AI session as a drawer, so the book keeps its full size.
  const isCompact = useIsCompactStage();
  const hasDockedSidebar = stage === 'building' && !isCompact;

  const isFinale = stage === 'finale';
  // The back cover only exists once the build is finished, so it opens in the finale.
  const maxSpread = isFinale ? BACK_COVER_SPREAD : builtSpreadCount;

  const { view, angle, shift, goTo, canTurn, beginDrag, scrubDrag, endDrag } =
    useBookTurn({ maxSpread });

  const { containerRef, pointerHandlers } = useBookDragGesture({
    enabled: isFinale || builtSpreadCount > 0,
    canTurn,
    onBegin: beginDrag,
    onScrub: scrubDrag,
    onEnd: endDrag,
  });

  const openBook = useCallback(() => goTo(1), [goTo]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-2 py-2 sm:px-6">
      <div
        ref={containerRef}
        {...pointerHandlers}
        style={{ perspective: `${BOOK_PERSPECTIVE_PX}px` }}
        className={cn(
          // Horizontal finger drags are ours (page turns), vertical ones still scroll pages.
          'pointer-events-none relative flex touch-page-turn items-center justify-center',
          maxSpread > 0 && 'cursor-grab active:cursor-grabbing',
          hasDockedSidebar ? BOOK_SIZE_CLASS_WITH_SIDEBAR : BOOK_SIZE_CLASS
        )}
      >
        <BookShadow shift={shift} />
        <BookSpread
          view={view}
          angle={angle}
          shift={shift}
          onOpenBook={openBook}
        />
        <BookGutter shift={shift} />
      </div>

      {builtSpreadCount > 0 && (
        <BookNavStrip
          currentSpread={activeSpread}
          maxSpread={maxSpread}
          onSelect={goTo}
        />
      )}
    </div>
  );
}
