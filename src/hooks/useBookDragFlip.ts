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

/**
 * Provides realistic mouse/pointer grab-and-flip physics for turning book pages.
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

  const [dragState, setDragState] = useState<BookDragState>({
    isDragging: false,
    direction: null,
    progress: 0,
  });

  const cancelPendingFrame = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => cancelPendingFrame, [cancelPendingFrame]);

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

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (startXRef.current === null || !activeDirectionRef.current) return;
      const box = containerRef.current?.getBoundingClientRect();
      if (!box) return;

      const deltaX = e.clientX - startXRef.current;
      const halfWidth = Math.max(140, box.width * 0.45);
      const raw =
        activeDirectionRef.current === 'next'
          ? -deltaX / halfWidth
          : deltaX / halfWidth;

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

      cancelPendingFrame();
      const dir = activeDirectionRef.current;
      const box = containerRef.current?.getBoundingClientRect();
      const deltaX = e.clientX - startXRef.current;
      const elapsed = performance.now() - startTimeRef.current;

      const halfWidth = Math.max(140, (box?.width ?? 600) * 0.45);
      const raw = dir === 'next' ? -deltaX / halfWidth : deltaX / halfWidth;
      const isQuickClick = Math.abs(deltaX) < 12 && elapsed < 280;
      const isQuickFlick = raw > 0.1 && elapsed < 300;
      const shouldTurn = raw >= 0.25 || isQuickFlick || isQuickClick;

      if (shouldTurn) {
        const startProgress = isQuickClick
          ? 0
          : Math.min(0.95, Math.max(0.04, raw));
        onPageChange(dir === 'next' ? currentIndex + 1 : currentIndex - 1, {
          startProgress,
        });
      }

      startXRef.current = null;
      activeDirectionRef.current = null;
      setDragState({ isDragging: false, direction: null, progress: 0 });
    },
    [cancelPendingFrame, currentIndex, onPageChange]
  );

  return {
    containerRef,
    dragState,
    pointerHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
    },
  };
}
