import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import type { CursorPhase } from '@/store/useBuilderStore';
import { playbackSetTimeout } from './playbackClock';

/**
 * Plays the animated cursor's gesture on a control: glide in, press, then run
 * `onClick`. Timed on the playback clock, so pausing or changing the build's
 * speed affects it like everything else. Returns a cancel function, which
 * also hides the cursor.
 */
export function playCursorClick(
  setPhase: (phase: CursorPhase) => void,
  onClick: () => void
): () => void {
  let cancelStep: (() => void) | null = null;

  setPhase('moving');
  cancelStep = playbackSetTimeout(() => {
    setPhase('clicking');
    cancelStep = playbackSetTimeout(() => {
      setPhase('hidden');
      onClick();
    }, ANIMATION_TIMINGS.CHAT_CURSOR_CLICK_MS);
  }, ANIMATION_TIMINGS.CHAT_CURSOR_GLIDE_MS);

  return () => {
    cancelStep?.();
    setPhase('hidden');
  };
}
