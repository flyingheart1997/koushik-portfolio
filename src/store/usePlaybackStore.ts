import { create } from 'zustand';

/** Selectable playback rates, slowest to fastest. `1` is normal speed. */
export const PLAYBACK_SPEEDS = [0.5, 1, 2, 4] as const;
export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

interface PlaybackState {
  /** Playback controls (hover zones) are opt-in via the Controls badge. */
  controlsEnabled: boolean;
  paused: boolean;
  speed: PlaybackSpeed;
  /** Turning controls off also restores normal playback. */
  toggleControls: () => void;
  togglePaused: () => void;
  /** One step faster; also resumes playback if it was paused. */
  speedUp: () => void;
  /** One step slower; also resumes playback if it was paused. */
  slowDown: () => void;
  reset: () => void;
}

function stepSpeed(current: PlaybackSpeed, delta: 1 | -1): PlaybackSpeed {
  const index = PLAYBACK_SPEEDS.indexOf(current) + delta;
  const clamped = Math.max(0, Math.min(PLAYBACK_SPEEDS.length - 1, index));
  return PLAYBACK_SPEEDS[clamped];
}

/**
 * Viewer-controlled playback of the scripted build (pause / slower / faster).
 * The shared clock in `utils/playbackClock.ts` reads this to scale time.
 */
export const usePlaybackStore = create<PlaybackState>()((set) => ({
  controlsEnabled: false,
  paused: false,
  speed: 1,
  toggleControls: () =>
    set((state) =>
      state.controlsEnabled
        ? { controlsEnabled: false, paused: false, speed: 1 }
        : { controlsEnabled: true }
    ),
  togglePaused: () => set((state) => ({ paused: !state.paused })),
  speedUp: () =>
    set((state) => ({ paused: false, speed: stepSpeed(state.speed, 1) })),
  slowDown: () =>
    set((state) => ({ paused: false, speed: stepSpeed(state.speed, -1) })),
  reset: () => set({ controlsEnabled: false, paused: false, speed: 1 }),
}));
