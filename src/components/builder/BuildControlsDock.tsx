'use client';

import { useBuilderStore } from '@/store/useBuilderStore';
import { PlaybackControlsButton } from './PlaybackControlsButton';
import { SkipBuildButton } from './SkipBuildButton';

/**
 * Fixed corner dock holding the Controls badge next to Skip Build while the
 * build runs (landing through celebration). Sits above the playback overlay.
 */
export function BuildControlsDock() {
  const stage = useBuilderStore((state) => state.stage);

  if (stage === 'celebration' || stage === 'finale') return null;

  return (
    <div
      data-controls-dock
      className="fixed top-5 right-5 z-50 flex items-center gap-2 lg:top-auto lg:bottom-5"
    >
      <PlaybackControlsButton />
      <SkipBuildButton />
    </div>
  );
}
