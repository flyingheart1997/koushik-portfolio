'use client';

import { SlidersHorizontal } from 'lucide-react';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { uiClasses } from '@/styles/uiClasses';
import { cn } from '@/utils/cn';

/**
 * "Controls" badge that switches the build's playback overlay (hover zones for
 * slower / pause / faster) on and off. Off by default.
 */
export function PlaybackControlsButton() {
  const enabled = usePlaybackStore((state) => state.controlsEnabled);
  const toggleControls = usePlaybackStore((state) => state.toggleControls);

  return (
    <button
      type="button"
      onClick={toggleControls}
      aria-pressed={enabled}
      aria-label={
        enabled
          ? 'Turn off build playback controls'
          : 'Turn on build playback controls'
      }
      className={cn(
        'cursor-pointer',
        uiClasses.roamingPill,
        enabled
          ? 'border-accent bg-elevated/90 text-text-primary shadow-[0_0_18px_var(--accent-glow)]'
          : 'border-white/12 bg-surface/75 text-text-muted hover:border-border-accent hover:text-text-primary'
      )}
    >
      <SlidersHorizontal className="h-3.5 w-3.5 text-accent" />
      <span>Controls</span>
    </button>
  );
}
