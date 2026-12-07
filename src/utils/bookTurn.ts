import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import {
  LEAF_ANGLE_LEFT,
  LEAF_ANGLE_RIGHT,
  LEAF_MIN_DURATION_SEC,
} from '@/config/bookStageConstants';
import { closedShiftPercent, isClosedSpread } from '@/utils/spreadModel';

/**
 * Pure model of one page turn. A turn moves the book between two spreads with
 * a single leaf. Whatever the direction, the leaf has the same two faces:
 *   front (right side)  = right page of the LOWER spread
 *   back  (left side)   = left page of the HIGHER spread
 * and the pages left standing under it are the left page of the lower spread
 * and the right page of the higher one. Only the leaf's angle and the order
 * of travel change with direction.
 */

export type TurnDirection = 'next' | 'prev';

export interface Turn {
  from: number;
  to: number;
}

export interface TurnSpan {
  lo: number;
  hi: number;
}

export function turnSpan({ from, to }: Turn): TurnSpan {
  return { lo: Math.min(from, to), hi: Math.max(from, to) };
}

export function turnDirection({ from, to }: Turn): TurnDirection {
  return to > from ? 'next' : 'prev';
}

/** Leaf angle (deg) once `progress` (0 = at `from`, 1 = at `to`) of the turn is done. */
export function leafAngleAt(turn: Turn, progress: number): number {
  const travelled = turnDirection(turn) === 'next' ? progress : 1 - progress;
  return LEAF_ANGLE_RIGHT + (LEAF_ANGLE_LEFT - LEAF_ANGLE_RIGHT) * travelled;
}

/** Inverse of `leafAngleAt`. */
export function turnProgressAt(turn: Turn, angle: number): number {
  const travelled =
    (angle - LEAF_ANGLE_RIGHT) / (LEAF_ANGLE_LEFT - LEAF_ANGLE_RIGHT);
  return turnDirection(turn) === 'next' ? travelled : 1 - travelled;
}

/**
 * Horizontal offset (% of book width) for a leaf at `angle`. The book slides
 * in lockstep with the leaf, so it centres itself as it closes and re-opens
 * as it opens, with nothing else to animate or time.
 */
export function layoutShiftPercent({ lo, hi }: TurnSpan, angle: number): number {
  const travelled =
    (angle - LEAF_ANGLE_RIGHT) / (LEAF_ANGLE_LEFT - LEAF_ANGLE_RIGHT);
  const from = closedShiftPercent(lo);
  return from + (closedShiftPercent(hi) - from) * travelled;
}

/** Seconds to finish a turn that still has `remaining` (0..1) left to travel. */
export function turnDurationSec(turn: Turn, remaining: number): number {
  const full =
    isClosedSpread(turn.from) || isClosedSpread(turn.to)
      ? ANIMATION_TIMINGS.BOOK_OPEN_DURATION_SEC
      : ANIMATION_TIMINGS.PAGE_FLIP_TRANSITION_SEC;
  return Math.max(LEAF_MIN_DURATION_SEC, full * remaining);
}
