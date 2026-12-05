import { MotionGlobalConfig, frameData } from 'framer-motion';
import { usePlaybackStore } from '@/store/usePlaybackStore';

/**
 * Single virtual clock that drives the whole scripted build: sequence delays,
 * typing, timers and every framer-motion animation. It advances with real
 * frames scaled by the playback speed and stands still while paused, so
 * pausing or changing speed affects everything consistently.
 *
 * framer-motion is switched to its manual-timing mode (JS-driven animations
 * that read `frameData.timestamp`) and this clock feeds it each frame.
 */

type ClockListener = (nowMs: number) => void;

/** Cap on a single real frame so returning to a hidden tab doesn't jump. */
const MAX_FRAME_MS = 100;

const listeners = new Set<ClockListener>();
let virtualNowMs = 0;
let lastRealMs: number | null = null;
let started = false;

function tick(realMs: number) {
  if (lastRealMs !== null) {
    const { paused, speed } = usePlaybackStore.getState();
    if (paused) {
      frameData.delta = 0;
    } else {
      const delta = Math.min(realMs - lastRealMs, MAX_FRAME_MS) * speed;
      virtualNowMs += delta;
      frameData.timestamp = virtualNowMs;
      frameData.delta = delta;
      // Copy so listeners may unsubscribe while we iterate.
      for (const listener of [...listeners]) listener(virtualNowMs);
    }
  }
  lastRealMs = realMs;
  requestAnimationFrame(tick);
}

function ensureStarted() {
  if (started || typeof window === 'undefined') return;
  started = true;
  MotionGlobalConfig.useManualTiming = true;
  requestAnimationFrame(tick);
}

/** Current virtual time in ms. */
export function playbackNow(): number {
  ensureStarted();
  return virtualNowMs;
}

/** Calls `listener` every advancing frame (not while paused). */
export function subscribeToPlaybackClock(listener: ClockListener): () => void {
  ensureStarted();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * `setTimeout` on the virtual clock. Returns a cancel function.
 */
export function playbackSetTimeout(
  callback: () => void,
  delayMs: number
): () => void {
  const dueAt = playbackNow() + delayMs;
  const unsubscribe = subscribeToPlaybackClock((now) => {
    if (now < dueAt) return;
    unsubscribe();
    callback();
  });
  return unsubscribe;
}

// Start before any animation is created so none begin on the wall clock.
ensureStarted();
