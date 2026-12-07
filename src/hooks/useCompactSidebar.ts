'use client';

import { useEffect, useState } from 'react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { useBuilderStore } from '@/store/useBuilderStore';
import { playbackSetTimeout } from '@/utils/playbackClock';
import { useIsCompactStage } from './useIsCompactStage';

/**
 * Controls the AI build sidebar on compact screens.
 *
 * - Docked by default, like on desktop.
 * - Folds away once the first prompt is submitted, so the book gets the room.
 * - A toggle badge then reopens it as a drawer over the book.
 *
 * State is tagged with `runKey`, so Replay starts docked again.
 */
export function useCompactSidebar() {
  const stage = useBuilderStore((state) => state.stage);
  const runKey = useBuilderStore((state) => state.runKey);
  const hasSubmittedPrompt = useBuilderStore((state) => state.chatEntries.length > 0);
  const isCompact = useIsCompactStage();

  const [collapsedRun, setCollapsedRun] = useState<number | null>(null);
  const [drawerRun, setDrawerRun] = useState<number | null>(null);

  useEffect(() => {
    if (!isCompact || stage !== 'building' || !hasSubmittedPrompt) return;
    return playbackSetTimeout(() => {
      setCollapsedRun(runKey);
    }, ANIMATION_TIMINGS.SIDEBAR_AUTO_COLLAPSE_MS);
  }, [isCompact, stage, hasSubmittedPrompt, runKey]);

  const isBuilding = stage === 'building';
  const isCollapsed = isBuilding && isCompact && collapsedRun === runKey;

  return {
    /** Docked sidebar beside the book. */
    showDockedSidebar: isBuilding && !isCollapsed,
    /** Toggle badge, shown while the sidebar is folded. */
    showToggleBadge: isCollapsed && drawerRun !== runKey,
    /** Drawer overlay, opened from the toggle badge. */
    isDrawerOpen: isCollapsed && drawerRun === runKey,
    openDrawer: () => setDrawerRun(runKey),
    closeDrawer: () => setDrawerRun(null),
  };
}
