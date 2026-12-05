import { useBuilderStore } from '@/store/useBuilderStore';
import {
  playbackNow,
  subscribeToPlaybackClock,
} from '@/utils/playbackClock';

/**
 * AbortSignal-aware delay on the playback clock, so it stretches, shrinks and
 * holds with the viewer's pause / speed controls.
 */
export function cancellableDelay(
  durationMs: number,
  signal: AbortSignal
): Promise<boolean> {
  if (signal.aborted) return Promise.resolve(false);
  if (durationMs <= 0) return Promise.resolve(true);

  return new Promise((resolve) => {
    const dueAt = playbackNow() + durationMs;
    let settled = false;

    const finish = (result: boolean) => {
      if (settled) return;
      settled = true;
      unsubscribe();
      signal.removeEventListener('abort', onAbort);
      resolve(result);
    };

    const onAbort = () => finish(false);
    const unsubscribe = subscribeToPlaybackClock((now) => {
      if (now >= dueAt) finish(true);
    });

    signal.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Event-driven wait until a page/diagram signals completion via Zustand,
 * with a safety max timeout (on the playback clock) so the sequence can
 * never deadlock.
 */
export function waitForPageSignal(
  signalKey: string,
  maxWaitMs: number,
  signal: AbortSignal
): Promise<boolean> {
  if (signal.aborted) return Promise.resolve(false);
  if (useBuilderStore.getState().completedPageSignals[signalKey]) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const dueAt = playbackNow() + maxWaitMs;
    let settled = false;

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      unsubscribeClock();
      unsubscribeStore();
      signal.removeEventListener('abort', onAbort);
      resolve(ok);
    };

    const onAbort = () => finish(false);

    const unsubscribeClock = subscribeToPlaybackClock((now) => {
      if (now >= dueAt) finish(true);
    });

    const unsubscribeStore = useBuilderStore.subscribe((state) => {
      if (state.completedPageSignals[signalKey]) {
        finish(true);
      }
    });

    signal.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Streams text on the playback clock using elapsed virtual time.
 */
export function animateTyping(
  text: string,
  charsPerSecond: number,
  onUpdate: (partial: string) => void,
  signal: AbortSignal
): Promise<boolean> {
  if (signal.aborted) return Promise.resolve(false);
  if (text.length === 0) {
    onUpdate('');
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const startedAt = playbackNow();
    let renderedLength = 0;
    let settled = false;

    const finish = (result: boolean) => {
      if (settled) return;
      settled = true;
      unsubscribe();
      signal.removeEventListener('abort', onAbort);
      resolve(result);
    };

    const onAbort = () => finish(false);

    const unsubscribe = subscribeToPlaybackClock((now) => {
      const nextLength = Math.min(
        text.length,
        Math.floor(((now - startedAt) / 1000) * charsPerSecond)
      );

      if (nextLength > renderedLength) {
        renderedLength = nextLength;
        onUpdate(text.slice(0, renderedLength));
      }

      if (renderedLength >= text.length) finish(true);
    });

    signal.addEventListener('abort', onAbort, { once: true });
  });
}
