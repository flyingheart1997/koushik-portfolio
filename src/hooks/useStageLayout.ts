'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { computeStageLayout, type StageLayout } from '@/utils/stageLayout';
import { isEmbeddedInFrame, subscribeToViewportChanges } from '@/utils/viewport';

/**
 * Encodes the viewport as a primitive string so `useSyncExternalStore` sees a
 * stable snapshot. Returns '' when the stage must be ignored (inside the
 * stage iframe itself, which always renders the app directly).
 */
function readViewportKey(): string {
  if (isEmbeddedInFrame()) return '';
  const coarse = window.matchMedia('(pointer: coarse)').matches ? 1 : 0;
  return `${window.innerWidth}|${window.innerHeight}|${coarse}`;
}

/**
 * Stage geometry for the current real viewport, or `null` when the app should
 * render directly (wide screens, or when running inside the stage iframe).
 */
export function useStageLayout(): StageLayout | null {
  const viewportKey = useSyncExternalStore(
    subscribeToViewportChanges,
    readViewportKey,
    () => ''
  );

  return useMemo(() => {
    if (!viewportKey) return null;
    const [width, height, coarse] = viewportKey.split('|').map(Number);
    return computeStageLayout({ width, height, coarse: coarse === 1 });
  }, [viewportKey]);
}
