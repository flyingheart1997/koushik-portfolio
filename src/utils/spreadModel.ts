import { CLOSED_SHIFT_PERCENT } from '@/config/bookStageConstants';

/**
 * The book is a row of spreads:
 *   0          closed front cover (only a right-hand page exists)
 *   1..3       open spreads (left page + right page)
 *   BACK_COVER closed back cover (only a left-hand page exists)
 * Whether a page *exists* decides whether anything (paper, shadow, content)
 * is drawn for it, so a missing page can never show up as an empty sheet.
 */

/** Spread after the three chapters: inside back endpaper + back cover. Unlocked in the finale. */
export const BACK_COVER_SPREAD = 4;

export type ContentSpread = 1 | 2 | 3;

export function hasLeftPage(spread: number): boolean {
  return spread >= 1;
}

export function hasRightPage(spread: number): boolean {
  return spread < BACK_COVER_SPREAD;
}

export function isClosedSpread(spread: number): boolean {
  return spread === 0 || spread === BACK_COVER_SPREAD;
}

/** Horizontal offset (% of book width) that centres the single visible page of a closed book. */
export function closedShiftPercent(spread: number): number {
  if (spread === 0) return -CLOSED_SHIFT_PERCENT;
  if (spread === BACK_COVER_SPREAD) return CLOSED_SHIFT_PERCENT;
  return 0;
}

export function spreadDotLabel(spread: number): string {
  if (spread === 0) return 'Cover';
  if (spread === BACK_COVER_SPREAD) return 'Back cover';
  return `Go to page ${spread}`;
}
