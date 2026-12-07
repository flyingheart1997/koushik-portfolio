'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface UseBookDragFlipOptions {
  currentIndex: number;
  maxUnlockedIndex: number;
  enabled: boolean;
  onPageChange: (nextIndex: number, meta?: { startProgress?: number }) => void;
}

export interface BookDragState {
  isDragging: boolean;
  direction: 'next' | 'prev' | null;
  progress: number; // 0 to 1
}

const IDLE_DRAG_STATE: BookDragState = {
  isDragging: false,
  direction: null,
  progress: 0,
};
/** A pointer must stay this close to its start (CSS px) and this fast to count as a tap. */
const TAP_MAX_DISTANCE_PX = 12;
const TAP_MAX_MS = 280;
const FLICK_MAX_MS = 300;
/** Fraction of the spread a drag must cover to turn the page on release. */
const TURN_THRESHOLD = 0.25;
const MIN_DRAG_HALF_WIDTH_PX = 140;

/**
 * Grab-and-flip physics for turning book pages with a mouse or a finger.
 *
 * The container should use `touch-action: pan-y` so horizontal drags reach
 * us as pointer events instead of being claimed by the browser for scrolling.
 */
export function useBookDragFlip({
  currentIndex,
  maxUnlockedIndex,
  enabled,
  onPageChange,
}: UseBookDragFlipOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const startXRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const activeDirectionRef = useRef<'next' | 'prev' | null>(null);
  const pendingProgressRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [dragState, setDragState] = useState<BookDragState>(IDLE_DRAG_STATE);

  const cancelPendingFrame = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => cancelPendingFrame, [cancelPendingFrame]);

  const resetGesture = useCallback(() => {
    cancelPendingFrame();
    startXRef.current = null;
    activeDirectionRef.current = null;
    setDragState(IDLE_DRAG_STATE);
  }, [cancelPendingFrame]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enabled) return;
      // Ignore clicks on interactive links/buttons inside pages
      const target = e.target as HTMLElement;
      if (target.closest('a, button')) return;

      const box = containerRef.current?.getBoundingClientRect();
      if (!box) return;

      const relativeX = (e.clientX - box.left) / box.width;
      const canNext = currentIndex < maxUnlockedIndex;
      const canPrev = currentIndex > 0;

      // Right half initiates forward flip; left half initiates backward flip
      let direction: 'next' | 'prev' | null = null;
      if (relativeX >= 0.5 && canNext) direction = 'next';
      else if (relativeX < 0.5 && canPrev) direction = 'prev';

      if (!direction) return;

      e.currentTarget.setPointerCapture(e.pointerId);
      startXRef.current = e.clientX;
      startTimeRef.current = performance.now();
      activeDirectionRef.current = direction;
      setDragState({ isDragging: true, direction, progress: 0.04 });
    },
    [currentIndex, maxUnlockedIndex, enabled]
  );

  const dragProgress = (
    direction: 'next' | 'prev',
    deltaX: number,
    boxWidth: number
  ) => {
    const halfWidth = Math.max(MIN_DRAG_HALF_WIDTH_PX, boxWidth * 0.45);
    return direction === 'next' ? -deltaX / halfWidth : deltaX / halfWidth;
  };

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (startXRef.current === null || !activeDirectionRef.current) return;
      const box = containerRef.current?.getBoundingClientRect();
      if (!box) return;

      const raw = dragProgress(
        activeDirectionRef.current,
        e.clientX - startXRef.current,
        box.width
      );
      pendingProgressRef.current = Math.max(0.02, Math.min(1, raw));

      // Coalesce pointer events to one React update per frame.
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const direction = activeDirectionRef.current;
        if (!direction) return;
        setDragState({
          isDragging: true,
          direction,
          progress: pendingProgressRef.current,
        });
      });
    },
    []
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (startXRef.current === null || !activeDirectionRef.current) return;

      const dir = activeDirectionRef.current;
      const box = containerRef.current?.getBoundingClientRect();
      const deltaX = e.clientX - startXRef.current;
      const elapsed = performance.now() - startTimeRef.current;

      const raw = dragProgress(dir, deltaX, box?.width ?? 600);
      const isQuickClick =
        Math.abs(deltaX) < TAP_MAX_DISTANCE_PX && elapsed < TAP_MAX_MS;
      const isQuickFlick = raw > 0.1 && elapsed < FLICK_MAX_MS;
      const shouldTurn = raw >= TURN_THRESHOLD || isQuickFlick || isQuickClick;

      if (shouldTurn) {
        const startProgress = isQuickClick
          ? 0
          : Math.min(0.95, Math.max(0.04, raw));
        onPageChange(dir === 'next' ? currentIndex + 1 : currentIndex - 1, {
          startProgress,
        });
      }

      resetGesture();
    },
    [currentIndex, onPageChange, resetGesture]
  );

  return {
    containerRef,
    dragState,
    pointerHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: finishDrag,
      // A cancelled pointer (the browser took over, e.g. a vertical scroll) must
      // never turn the page: just drop the gesture and let the leaf fold back.
      onPointerCancel: resetGesture,
    },
  };
}
