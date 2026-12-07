'use client';

import { useCallback, useEffect, useRef } from 'react';
import { DRAG } from '@/config/bookStageConstants';
import type { TurnDirection } from '@/utils/bookTurn';

interface UseBookDragGestureOptions {
  enabled: boolean;
  /** Whether the book can turn this way from where it is now. */
  canTurn: (direction: TurnDirection) => boolean;
  onBegin: (direction: TurnDirection) => void;
  /** Called on every pointer move with the turn progress (0..1). Must not set React state. */
  onScrub: (progress: number) => void;
  /** `commit` is false when the gesture was too short, or the browser cancelled it. */
  onEnd: (commit: boolean) => void;
}

interface Gesture {
  pointerId: number;
  direction: TurnDirection;
  startX: number;
  startTime: number;
  halfWidth: number;
}

type PointerEvt = React.PointerEvent<HTMLDivElement>;

/** Turn progress for a pointer that has moved `deltaX` px: dragging towards the spine turns the page. */
function progressFor(direction: TurnDirection, deltaX: number, halfWidth: number) {
  return (direction === 'next' ? -deltaX : deltaX) / halfWidth;
}

/**
 * Grab-and-flip gesture for turning pages with a mouse or a finger. It only
 * reports what the pointer is doing; the caller owns the leaf. Reporting is
 * per-event and state-free, so a drag never re-renders React.
 *
 * The container should use the `touch-page-turn` class so horizontal drags reach us
 * as pointer events instead of being claimed by the browser for scrolling.
 */
export function useBookDragGesture(options: UseBookDragGestureOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gestureRef = useRef<Gesture | null>(null);

  // Handlers read the latest callbacks without being re-created each render.
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  });

  const handlePointerDown = useCallback((e: PointerEvt) => {
    const { enabled, canTurn, onBegin, onScrub } = optionsRef.current;
    if (!enabled || gestureRef.current) return;
    // Links and buttons inside pages keep their own clicks.
    if ((e.target as HTMLElement).closest('a, button')) return;

    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;

    // Right half grabs the next leaf; left half grabs the previous one.
    const direction: TurnDirection =
      (e.clientX - box.left) / box.width >= 0.5 ? 'next' : 'prev';
    if (!canTurn(direction)) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    gestureRef.current = {
      pointerId: e.pointerId,
      direction,
      startX: e.clientX,
      startTime: performance.now(),
      halfWidth: Math.max(
        DRAG.MIN_HALF_WIDTH_PX,
        box.width * DRAG.HALF_WIDTH_FRACTION
      ),
    };
    onBegin(direction);
    onScrub(DRAG.MIN_PROGRESS);
  }, []);

  const handlePointerMove = useCallback((e: PointerEvt) => {
    const gesture = gestureRef.current;
    if (!gesture || e.pointerId !== gesture.pointerId) return;

    const raw = progressFor(
      gesture.direction,
      e.clientX - gesture.startX,
      gesture.halfWidth
    );
    optionsRef.current.onScrub(Math.max(DRAG.MIN_PROGRESS, Math.min(1, raw)));
  }, []);

  const handlePointerUp = useCallback((e: PointerEvt) => {
    const gesture = gestureRef.current;
    if (!gesture || e.pointerId !== gesture.pointerId) return;
    gestureRef.current = null;

    const deltaX = e.clientX - gesture.startX;
    const elapsed = performance.now() - gesture.startTime;
    const raw = progressFor(gesture.direction, deltaX, gesture.halfWidth);

    const isTap =
      Math.abs(deltaX) < DRAG.TAP_MAX_DISTANCE_PX && elapsed < DRAG.TAP_MAX_MS;
    const isFlick =
      raw > DRAG.FLICK_MIN_PROGRESS && elapsed < DRAG.FLICK_MAX_MS;
    optionsRef.current.onEnd(raw >= DRAG.TURN_THRESHOLD || isFlick || isTap);
  }, []);

  // A cancelled pointer (the browser took over, e.g. a vertical scroll) must
  // never turn the page: the leaf just settles back.
  const handlePointerCancel = useCallback((e: PointerEvt) => {
    const gesture = gestureRef.current;
    if (!gesture || e.pointerId !== gesture.pointerId) return;
    gestureRef.current = null;
    optionsRef.current.onEnd(false);
  }, []);

  return {
    containerRef,
    pointerHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
    },
  };
}
