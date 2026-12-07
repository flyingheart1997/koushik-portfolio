'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  type AnimationPlaybackControls,
} from 'framer-motion';
import { LEAF_ANGLE_RIGHT, LEAF_EASE } from '@/config/bookStageConstants';
import { useBuilderStore } from '@/store/useBuilderStore';
import {
  layoutShiftPercent,
  leafAngleAt,
  turnDurationSec,
  turnProgressAt,
  turnSpan,
  type Turn,
  type TurnDirection,
  type TurnSpan,
} from '@/utils/bookTurn';
import { closedShiftPercent } from '@/utils/spreadModel';

/** What the book is showing: a settled spread, or a turn in progress. */
export interface BookView {
  settled: number;
  turn: Turn | null;
}

interface UseBookTurnOptions {
  /** Highest spread the reader may reach right now. */
  maxSpread: number;
}

/**
 * Owns the book's page-turn state. One persistent leaf is driven by a motion
 * value (`angle`), whether it is being dragged, clicked or turned by the build
 * sequence, so nothing remounts between a drag and its release. `shift` is the
 * book's horizontal slide, derived from the leaf so the two never disagree.
 *
 * Visible content is derived from `view`, never straight from the store, so an
 * external spread change shows the leaf starting to turn instead of flashing
 * the destination for a frame.
 */
export function useBookTurn({ maxSpread }: UseBookTurnOptions) {
  const activeSpread = useBuilderStore((state) => state.activeSpread);
  const setActiveSpread = useBuilderStore((state) => state.setActiveSpread);

  const [view, setView] = useState<BookView>(() => ({
    settled: activeSpread,
    turn: null,
  }));
  const angle = useMotionValue(LEAF_ANGLE_RIGHT);
  const shift = useMotionValue(closedShiftPercent(activeSpread));

  /** The spread the book shows, or is turning towards. */
  const shownRef = useRef(activeSpread);
  const turnRef = useRef<Turn | null>(null);
  const spanRef = useRef<TurnSpan | null>(null);
  const playbackRef = useRef<AnimationPlaybackControls | null>(null);

  useMotionValueEvent(angle, 'change', (latest) => {
    if (spanRef.current) {
      shift.set(layoutShiftPercent(spanRef.current, latest));
    }
  });

  const land = useCallback(
    (spread: number) => {
      playbackRef.current?.stop();
      playbackRef.current = null;
      turnRef.current = null;
      spanRef.current = null;
      shift.set(closedShiftPercent(spread));
      setView({ settled: spread, turn: null });
    },
    [shift]
  );

  /** Mounts the leaf at the start of `turn`, dropping any turn still in flight. */
  const beginTurn = useCallback(
    (turn: Turn) => {
      playbackRef.current?.stop();
      playbackRef.current = null;
      turnRef.current = turn;
      spanRef.current = turnSpan(turn);
      angle.jump(leafAngleAt(turn, 0));
      shift.set(layoutShiftPercent(spanRef.current, angle.get()));
      setView((current) => ({ ...current, turn }));
    },
    [angle, shift]
  );

  /** Animates the leaf from wherever it is to `progress` of `turn`, then lands on `landOn`. */
  const settleTurn = useCallback(
    (turn: Turn, progress: number, landOn: number) => {
      const remaining = Math.abs(
        progress - turnProgressAt(turn, angle.get())
      );
      playbackRef.current?.stop();
      playbackRef.current = animate(angle, leafAngleAt(turn, progress), {
        duration: turnDurationSec(turn, remaining),
        ease: LEAF_EASE,
        onComplete: () => land(landOn),
      });
    },
    [angle, land]
  );

  const playTurn = useCallback(
    (turn: Turn) => {
      beginTurn(turn);
      settleTurn(turn, 1, turn.to);
    },
    [beginTurn, settleTurn]
  );

  /** Turns the book to `index` (click, nav strip, cover button). */
  const goTo = useCallback(
    (index: number) => {
      const to = Math.max(0, Math.min(maxSpread, index));
      const from = shownRef.current;
      if (to === from) return;
      shownRef.current = to;
      setActiveSpread(to);
      playTurn({ from, to });
    },
    [maxSpread, playTurn, setActiveSpread]
  );

  // The build sequence (and replay) moves `activeSpread` directly.
  useEffect(() => {
    if (activeSpread === shownRef.current) return;
    const from = shownRef.current;
    shownRef.current = activeSpread;
    playTurn({ from, to: activeSpread });
  }, [activeSpread, playTurn]);

  useEffect(
    () => () => {
      playbackRef.current?.stop();
    },
    []
  );

  const canTurn = useCallback(
    (direction: TurnDirection) =>
      direction === 'next' ? shownRef.current < maxSpread : shownRef.current > 0,
    [maxSpread]
  );

  const beginDrag = useCallback(
    (direction: TurnDirection) => {
      const from = shownRef.current;
      beginTurn({ from, to: direction === 'next' ? from + 1 : from - 1 });
    },
    [beginTurn]
  );

  const scrubDrag = useCallback(
    (progress: number) => {
      if (turnRef.current) angle.set(leafAngleAt(turnRef.current, progress));
    },
    [angle]
  );

  const endDrag = useCallback(
    (commit: boolean) => {
      const turn = turnRef.current;
      if (!turn) return;
      if (commit) {
        shownRef.current = turn.to;
        setActiveSpread(turn.to);
        settleTurn(turn, 1, turn.to);
      } else {
        settleTurn(turn, 0, turn.from);
      }
    },
    [setActiveSpread, settleTurn]
  );

  return { view, angle, shift, goTo, canTurn, beginDrag, scrubDrag, endDrag };
}
