'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { useBookDragFlip } from '@/hooks/useBookDragFlip';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useBuilderStore } from '@/store/useBuilderStore';
import { cn } from '@/utils/cn';
import { playbackSetTimeout } from '@/utils/playbackClock';
import { BookCover } from './BookCover';
import { PageEdgeShade } from './PageEdgeShade';
import { AntarisCaseStudyPage } from './pages/AntarisCaseStudyPage';
import { ArchitectureDiagramPage } from './pages/ArchitectureDiagramPage';
import { CareerDiagramPage } from './pages/CareerDiagramPage';
import { ConnectPillarsPage } from './pages/ConnectPillarsPage';
import { SummaryPage } from './pages/SummaryPage';
import { TechStackPage } from './pages/TechStackPage';

/** Z offsets (px) that keep the gutter above the leaf, and the leaf above the base pages. */
const SPREAD_SIZE_CLASS =
  'w-[min(calc(100vw-96px),1120px)] h-[min(730px,calc(100vh-115px))] portrait:h-[min(980px,calc(100vh-160px))]';
const GUTTER_Z_PX = 3;
const LEAF_Z_PX = 1;
/** Mobile leaf turns past edge-on (90°) so backface-hidden removes it cleanly, never fading. */
const MOBILE_LEAF_MAX_DEG = 105;

interface AutoFlipState {
  from: number;
  to: number;
  direction: 'next' | 'prev';
  startRotation: number;
  endRotation: number;
  durationSec: number;
}

interface MobileFlipState {
  from: number;
  to: number;
  direction: 'next' | 'prev';
  startRotation: number;
  endRotation: number;
  durationSec: number;
}

export function BookStage() {
  const stage = useBuilderStore((state) => state.stage);
  const builtSpreadCount = useBuilderStore((state) => state.builtSpreadCount);
  const activeSpread = useBuilderStore((state) => state.activeSpread);
  const activeMobilePage = useBuilderStore((state) => state.activeMobilePage);
  const spreadPhase = useBuilderStore((state) => state.spreadPhase);
  const setActiveSpread = useBuilderStore((state) => state.setActiveSpread);
  const setActiveMobilePage = useBuilderStore(
    (state) => state.setActiveMobilePage
  );

  const isTwoPageSpread = useMediaQuery('(min-width: 768px)');
  const isFinale = stage === 'finale';

  const maxSpread = builtSpreadCount; // 0..3
  const maxMobilePage = builtSpreadCount * 2; // 0..6

  const prevSpreadRef = useRef(activeSpread);
  const skipNextAutoFlipRef = useRef(false);
  // Cancel functions for flip-cleanup timers (on the playback clock).
  const flipTimerRef = useRef<(() => void) | null>(null);
  const mobileTimerRef = useRef<(() => void) | null>(null);
  const [autoFlip, setAutoFlip] = useState<AutoFlipState | null>(null);
  const [mobileFlip, setMobileFlip] = useState<MobileFlipState | null>(null);

  const launchDesktopFlip = useCallback(
    (from: number, to: number, startProgress = 0) => {
      flipTimerRef.current?.();
      if (startProgress >= 0.94) {
        setAutoFlip(null);
        return;
      }

      const direction: 'next' | 'prev' = to > from ? 'next' : 'prev';
      const baseSec =
        from === 0 || to === 0
          ? ANIMATION_TIMINGS.BOOK_OPEN_DURATION_SEC
          : ANIMATION_TIMINGS.PAGE_FLIP_TRANSITION_SEC;
      const remaining = Math.max(0.26, 1 - startProgress);
      const durationSec = Math.max(0.24, baseSec * remaining);

      const startRotation =
        direction === 'next'
          ? -startProgress * 180
          : -180 + startProgress * 180;
      const endRotation = direction === 'next' ? -180 : 0;

      setAutoFlip({
        from,
        to,
        direction,
        startRotation,
        endRotation,
        durationSec,
      });

      flipTimerRef.current = playbackSetTimeout(
        () => {
          setAutoFlip(null);
        },
        Math.round(durationSec * 1000) + 50
      );
    },
    []
  );

  // Trigger physical 3D leaf turn for external programmatic changes (AI build sequence)
  useEffect(() => {
    const prev = prevSpreadRef.current;
    if (prev === activeSpread) return;
    prevSpreadRef.current = activeSpread;

    if (skipNextAutoFlipRef.current) {
      skipNextAutoFlipRef.current = false;
      return;
    }

    const startRaf = requestAnimationFrame(() => {
      launchDesktopFlip(prev, activeSpread, 0);
    });

    return () => {
      cancelAnimationFrame(startRaf);
    };
  }, [activeSpread, launchDesktopFlip]);

  useEffect(() => {
    return () => {
      flipTimerRef.current?.();
      mobileTimerRef.current?.();
    };
  }, []);

  const currentIndex = isTwoPageSpread ? activeSpread : activeMobilePage;
  const maxUnlocked = isTwoPageSpread ? maxSpread : maxMobilePage;

  const handleIndexChange = useCallback(
    (rawNext: number, meta?: { startProgress?: number }) => {
      const clamped = Math.max(0, Math.min(maxUnlocked, rawNext));
      if (clamped === currentIndex) return;

      const startProgress = meta?.startProgress ?? 0;

      if (isTwoPageSpread) {
        prevSpreadRef.current = clamped;
        skipNextAutoFlipRef.current = true;
        launchDesktopFlip(currentIndex, clamped, startProgress);
        setActiveSpread(clamped);
      } else {
        mobileTimerRef.current?.();
        const direction: 'next' | 'prev' =
          clamped > currentIndex ? 'next' : 'prev';
        const remaining = Math.max(0.28, 1 - startProgress);
        const durationSec = Math.max(
          0.26,
          ANIMATION_TIMINGS.PAGE_FLIP_TRANSITION_SEC * 0.72 * remaining
        );
        const startRotation =
          direction === 'next'
            ? -startProgress * MOBILE_LEAF_MAX_DEG
            : -MOBILE_LEAF_MAX_DEG + startProgress * MOBILE_LEAF_MAX_DEG;
        const endRotation = direction === 'next' ? -MOBILE_LEAF_MAX_DEG : 0;

        setMobileFlip({
          from: currentIndex,
          to: clamped,
          direction,
          startRotation,
          endRotation,
          durationSec,
        });
        setActiveMobilePage(clamped);

        mobileTimerRef.current = playbackSetTimeout(
          () => {
            setMobileFlip(null);
          },
          Math.round(durationSec * 1000) + 45
        );
      }
    },
    [
      currentIndex,
      isTwoPageSpread,
      launchDesktopFlip,
      maxUnlocked,
      setActiveMobilePage,
      setActiveSpread,
    ]
  );

  const { containerRef, dragState, pointerHandlers } = useBookDragFlip({
    currentIndex,
    maxUnlockedIndex: maxUnlocked,
    enabled: isFinale || builtSpreadCount > 0,
    onPageChange: handleIndexChange,
  });

  const renderSpreadLeft = (spreadNum: number) => {
    if (spreadNum <= 0) return null;
    const phase = spreadPhase[spreadNum as 1 | 2 | 3] ?? 0;
    const instant = isFinale || spreadNum < builtSpreadCount;
    if (spreadNum === 1)
      return <SummaryPage side="left" phase={phase} instant={instant} />;
    if (spreadNum === 2)
      return <TechStackPage side="left" phase={phase} instant={instant} />;
    return (
      <AntarisCaseStudyPage side="left" phase={phase} instant={instant} />
    );
  };

  const renderSpreadRight = (spreadNum: number) => {
    if (spreadNum <= 0) {
      return (
        <BookCover
          canOpen={builtSpreadCount >= 1}
          onOpenBook={() => handleIndexChange(1)}
        />
      );
    }
    const phase = spreadPhase[spreadNum as 1 | 2 | 3] ?? 0;
    const instant = isFinale || spreadNum < builtSpreadCount;
    if (spreadNum === 1)
      return <CareerDiagramPage side="right" phase={phase} instant={instant} />;
    if (spreadNum === 2)
      return (
        <ArchitectureDiagramPage side="right" phase={phase} instant={instant} />
      );
    return (
      <ConnectPillarsPage side="right" phase={phase} instant={instant} />
    );
  };

  const renderSinglePage = (pageNum: number) => {
    if (pageNum === 0) {
      return (
        <BookCover
          canOpen={builtSpreadCount >= 1}
          onOpenBook={() => handleIndexChange(1)}
        />
      );
    }
    const spreadNum = Math.ceil(pageNum / 2) as 1 | 2 | 3;
    const phase = spreadPhase[spreadNum] ?? 0;
    const instant = isFinale || spreadNum < builtSpreadCount;

    if (pageNum === 1)
      return <SummaryPage side="single" phase={phase} instant={instant} />;
    if (pageNum === 2)
      return <CareerDiagramPage side="single" phase={phase} instant={instant} />;
    if (pageNum === 3)
      return <TechStackPage side="single" phase={phase} instant={instant} />;
    if (pageNum === 4)
      return (
        <ArchitectureDiagramPage
          side="single"
          phase={phase}
          instant={instant}
        />
      );
    if (pageNum === 5)
      return (
        <AntarisCaseStudyPage side="single" phase={phase} instant={instant} />
      );
    return (
      <ConnectPillarsPage side="single" phase={phase} instant={instant} />
    );
  };

  const activeFlipRotation =
    dragState.isDragging && dragState.direction === 'next'
      ? -dragState.progress * 180
      : dragState.isDragging && dragState.direction === 'prev'
        ? dragState.progress * 180
        : 0;

  const isClosedBook = isTwoPageSpread && activeSpread === 0;
  // The chat sidebar only exists on `lg+` while building, so narrower tablets
  // and the finale can use (almost) the full viewport width for the spread.
  // Tall portrait screens also get taller pages instead of empty space.
  const bookWidthClass = isTwoPageSpread
    ? stage === 'building'
      ? `${SPREAD_SIZE_CLASS} lg:w-[min(calc(100vw-450px),1080px)] lg:h-[min(710px,calc(100vh-110px))] lg:portrait:h-[min(980px,calc(100vh-160px))]`
      : SPREAD_SIZE_CLASS
    : 'w-[calc(100vw-24px)] max-w-[390px] h-[min(560px,calc(100vh-165px))]';

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-2 py-2 sm:px-6">
      <div
        ref={containerRef}
        {...pointerHandlers}
        style={{ perspective: '2600px' }}
        className={cn(
          // pan-y: horizontal finger drags are ours (page turns), vertical ones still scroll pages.
          'pointer-events-none relative flex touch-pan-y items-center justify-center',
          maxUnlocked > 0 ? 'cursor-grab active:cursor-grabbing' : '',
          bookWidthClass
        )}
      >
        {isTwoPageSpread ? (
          <motion.div
            animate={{ x: isClosedBook ? '-25%' : '0%' }}
            transition={{
              duration: ANIMATION_TIMINGS.BOOK_OPEN_DURATION_SEC,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformStyle: 'preserve-3d' }}
            className={cn(
              'relative grid h-full w-full grid-cols-2 rounded-2xl',
              !isClosedBook && 'bg-book-paper shadow-[0_28px_72px_rgba(0,0,0,0.68)]'
            )}
          >
            {/*
              Curved center gutter + crease. Lifted on the Z axis so it never
              shares a plane with the flipping leaf (coplanar faces z-fight and
              flicker inside a preserve-3d context), and faded instead of popped
              when the book opens or closes.
            */}
            <motion.div
              aria-hidden
              initial={false}
              animate={{ opacity: isClosedBook ? 0 : 1 }}
              transition={{ duration: 0.35, delay: isClosedBook ? 0 : 0.25 }}
              style={{ transform: `translateZ(${GUTTER_Z_PX}px)` }}
              className="pointer-events-none absolute top-0 bottom-0 left-1/2 z-20 flex w-14 -translate-x-1/2 items-stretch"
            >
              <div className="flex-1 bg-linear-to-r from-transparent via-white/2.5 to-black/35" />
              <div className="w-px bg-black/75 shadow-[0_0_6px_rgba(0,0,0,0.85)]" />
              <div className="flex-1 bg-linear-to-l from-transparent via-white/2.5 to-black/35" />
            </motion.div>

            {/* Left Page Base */}
            <div
              data-book-face={isClosedBook ? undefined : 'true'}
              className={cn(
                'h-full overflow-hidden rounded-l-2xl',
                isClosedBook ||
                  (autoFlip?.direction === 'next' && autoFlip.from === 0) ||
                  (autoFlip?.direction === 'prev' && autoFlip.to === 0)
                  ? 'pointer-events-none opacity-0'
                  : 'pointer-events-auto bg-book-paper'
              )}
            >
              {dragState.isDragging && dragState.direction === 'prev'
                ? renderSpreadLeft(activeSpread - 1)
                : autoFlip
                  ? autoFlip.direction === 'prev'
                    ? renderSpreadLeft(autoFlip.to)
                    : renderSpreadLeft(autoFlip.from)
                  : renderSpreadLeft(activeSpread)}
            </div>

            {/* Right Page Base */}
            <div
              data-book-face="true"
              className="pointer-events-auto relative h-full overflow-hidden rounded-r-2xl bg-book-paper"
            >
              {dragState.isDragging &&
                dragState.direction === 'next' &&
                activeSpread < maxSpread
                ? renderSpreadRight(activeSpread + 1)
                : autoFlip
                  ? autoFlip.direction === 'prev'
                    ? renderSpreadRight(autoFlip.from)
                    : renderSpreadRight(autoFlip.to)
                  : renderSpreadRight(activeSpread)}
            </div>

            {/* Programmatic / Click / Drag-Release 3D Cover-Open & Page-Flip Leaf */}
            {!dragState.isDragging && autoFlip && (
              <motion.div
                key={`autoflip-${autoFlip.from}-${autoFlip.to}-${autoFlip.direction}`}
                initial={{
                  rotateY: autoFlip.startRotation,
                }}
                animate={{
                  rotateY: autoFlip.endRotation,
                }}
                transition={{
                  duration: autoFlip.durationSec,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  transformStyle: 'preserve-3d',
                  transformOrigin: 'left center',
                  z: LEAF_Z_PX,
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute top-0 right-0 bottom-0 left-1/2 z-30"
              >
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className="absolute inset-0 overflow-hidden rounded-r-2xl bg-book-paper shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
                >
                  {autoFlip.direction === 'next'
                    ? renderSpreadRight(autoFlip.from)
                    : renderSpreadRight(autoFlip.to)}
                  <PageEdgeShade edge="left" />
                </div>

                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className="absolute inset-0 overflow-hidden rounded-l-2xl bg-book-paper shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
                >
                  {autoFlip.direction === 'next'
                    ? renderSpreadLeft(autoFlip.to)
                    : renderSpreadLeft(autoFlip.from)}
                  <PageEdgeShade edge="right" />
                </div>
              </motion.div>
            )}

            {/* Mouse-Dragged 3D Turning Leaf (Forward — Single Smooth Fold) */}
            {dragState.isDragging && dragState.direction === 'next' && (
              <div
                style={{
                  transformStyle: 'preserve-3d',
                  transformOrigin: 'left center',
                  transform: `translateZ(${LEAF_Z_PX}px) rotateY(${activeFlipRotation}deg)`,
                }}
                className="pointer-events-none absolute top-0 right-0 bottom-0 left-1/2 z-30"
              >
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className="absolute inset-0 overflow-hidden rounded-r-2xl bg-book-paper"
                >
                  {renderSpreadRight(activeSpread)}
                </div>
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className="absolute inset-0 overflow-hidden rounded-l-2xl bg-book-paper"
                >
                  {activeSpread < maxSpread && renderSpreadLeft(activeSpread + 1)}
                </div>
              </div>
            )}

            {/* Mouse-Dragged 3D Turning Leaf (Backward — Single Smooth Fold) */}
            {dragState.isDragging && dragState.direction === 'prev' && (
              <div
                style={{
                  transformStyle: 'preserve-3d',
                  transformOrigin: 'right center',
                  transform: `translateZ(${LEAF_Z_PX}px) rotateY(${activeFlipRotation}deg)`,
                }}
                className="pointer-events-none absolute top-0 right-1/2 bottom-0 left-0 z-30"
              >
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className="absolute inset-0 overflow-hidden rounded-l-2xl bg-book-paper"
                >
                  {renderSpreadLeft(activeSpread)}
                </div>
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className="absolute inset-0 overflow-hidden rounded-r-2xl bg-book-paper"
                >
                  {renderSpreadRight(activeSpread - 1)}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <div
            style={{ perspective: '1800px' }}
            className="relative h-full w-full"
          >
            {/* Stationary Base Page */}
            <div
              data-book-face="true"
              className="pointer-events-auto isolate h-full w-full overflow-hidden rounded-2xl bg-book-paper"
            >
              {mobileFlip && mobileFlip.direction === 'prev'
                ? renderSinglePage(mobileFlip.from)
                : dragState.isDragging &&
                  dragState.direction === 'next' &&
                  activeMobilePage < maxUnlocked
                  ? renderSinglePage(activeMobilePage + 1)
                  : renderSinglePage(activeMobilePage)}
            </div>

            {/* Live Drag Fold Feedback on Mobile */}
            {dragState.isDragging && (
              <div
                style={{
                  transformOrigin: 'left center',
                  backfaceVisibility: 'hidden',
                  transform: `translateZ(${LEAF_Z_PX}px) rotateY(${dragState.direction === 'next'
                      ? -dragState.progress * MOBILE_LEAF_MAX_DEG
                      : -MOBILE_LEAF_MAX_DEG +
                      dragState.progress * MOBILE_LEAF_MAX_DEG
                    }deg)`,
                }}
                className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-2xl bg-book-paper shadow-2xl"
              >
                {dragState.direction === 'next'
                  ? renderSinglePage(activeMobilePage)
                  : activeMobilePage > 0 &&
                  renderSinglePage(activeMobilePage - 1)}
                <PageEdgeShade edge="left" />
              </div>
            )}

            {/* Animated 3D Leaf Turn on Mobile Click / Release */}
            {!dragState.isDragging && mobileFlip && (
              <motion.div
                key={`mobile-flip-${mobileFlip.from}-${mobileFlip.to}-${mobileFlip.direction}`}
                initial={{ rotateY: mobileFlip.startRotation }}
                animate={{ rotateY: mobileFlip.endRotation }}
                transition={{
                  duration: mobileFlip.durationSec,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  transformOrigin: 'left center',
                  backfaceVisibility: 'hidden',
                  z: LEAF_Z_PX,
                }}
                className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-2xl bg-book-paper shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
              >
                {mobileFlip.direction === 'next'
                  ? renderSinglePage(mobileFlip.from)
                  : renderSinglePage(mobileFlip.to)}
                <PageEdgeShade edge="left" />
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* Clean Page Navigation Strip */}
      {builtSpreadCount > 0 && (
        <div className="pointer-events-auto flex items-center justify-center gap-3 text-xs text-text-muted">
          <button
            type="button"
            disabled={currentIndex <= 0}
            onClick={() => handleIndexChange(currentIndex - 1)}
            aria-label="Previous page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface/90 text-text-primary transition-colors hover:border-border-accent disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: maxUnlocked + 1 }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleIndexChange(idx)}
                aria-label={idx === 0 ? 'Cover' : `Go to page ${idx}`}
                className={cn(
                  'h-2 rounded-full transition-all cursor-pointer',
                  currentIndex === idx
                    ? 'w-6 bg-accent'
                    : 'w-2 bg-border-subtle hover:bg-text-muted'
                )}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={currentIndex >= maxUnlocked}
            onClick={() => handleIndexChange(currentIndex + 1)}
            aria-label="Next page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface/90 text-text-primary transition-colors hover:border-border-accent disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
