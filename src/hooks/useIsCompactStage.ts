'use client';

import { useSyncExternalStore } from 'react';
import { COMPACT_VIEWPORT_MAX_WIDTH } from '@/config/stageConstants';
import { isEmbeddedInFrame, subscribeToViewportChanges } from '@/utils/viewport';

export function readIsCompactStage(): boolean {
  return isEmbeddedInFrame() || window.innerWidth <= COMPACT_VIEWPORT_MAX_WIDTH;
}

/**
 * True inside the scaled small-screen stage, or on narrower desktop-class
 * viewports. Used to fold the build sidebar away so the book keeps its room.
 */
export function useIsCompactStage(): boolean {
  return useSyncExternalStore(subscribeToViewportChanges, readIsCompactStage, () => false);
}
