'use client';

import { useEffect, useRef, useState } from 'react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import {
  useBuilderStore,
  type BuilderState,
  type CursorPhase,
} from '@/store/useBuilderStore';
import { playCursorClick } from '@/utils/cursorClickSequence';
import { playbackSetTimeout } from '@/utils/playbackClock';
import { readIsCompactStage, useIsCompactStage } from './useIsCompactStage';

/** True from the first typed character of a prompt until it is sent. */
const selectIsComposing = (state: BuilderState) =>
  state.typingPrompt !== '' ||
  state.isChatSendEnabled ||
  state.chatCursorPhase !== 'hidden';

/**
 * Controls the AI build sidebar.
 *
 * - Wide screens: docked beside the book for the whole build.
 * - Compact screens: always a drawer over the book, never docked, so the book
 *   keeps its size. The animated cursor opens it while a prompt is being typed
 *   and closes it shortly after the prompt is submitted; the toggle badge
 *   opens it again on demand. Auto and manual opening look the same.
 *
 * Open state is tagged with `runKey`, so Replay starts closed again.
 */
export function useCompactSidebar() {
  const stage = useBuilderStore((state) => state.stage);
  const runKey = useBuilderStore((state) => state.runKey);
  const hasSubmittedPrompt = useBuilderStore((state) => state.chatEntries.length > 0);
  const isComposing = useBuilderStore(selectIsComposing);
  const isCompact = useIsCompactStage();

  const [openRun, setOpenRun] = useState<number | null>(null);
  const [openCursorPhase, setOpenCursorPhase] = useState<CursorPhase>('hidden');
  const [closeCursorPhase, setCloseCursorPhase] = useState<CursorPhase>('hidden');

  const isOpen = openRun === runKey;
  const isOpenRef = useRef(isOpen);
  const cancelOpenCursorRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    isOpenRef.current = isOpen;
  });

  // A new prompt starts: the cursor clicks the toggle badge to bring the drawer up.
  useEffect(() => {
    let wasComposing = selectIsComposing(useBuilderStore.getState());
    const unsubscribe = useBuilderStore.subscribe((state) => {
      const composing = selectIsComposing(state);
      const started = composing && !wasComposing;
      wasComposing = composing;
      if (!started || state.stage !== 'building' || !readIsCompactStage()) return;
      if (isOpenRef.current) return;

      cancelOpenCursorRef.current?.();
      cancelOpenCursorRef.current = playCursorClick(setOpenCursorPhase, () =>
        setOpenRun(state.runKey)
      );
    });
    return () => {
      unsubscribe();
      cancelOpenCursorRef.current?.();
    };
  }, []);

  // The prompt was sent: let the reader see it land, then the cursor clicks the close button.
  useEffect(() => {
    if (!isCompact || stage !== 'building' || !hasSubmittedPrompt || isComposing) {
      return;
    }
    let cancelClick: (() => void) | null = null;
    const cancelWait = playbackSetTimeout(() => {
      cancelClick = playCursorClick(setCloseCursorPhase, () => setOpenRun(null));
    }, ANIMATION_TIMINGS.SIDEBAR_AUTO_COLLAPSE_MS);
    return () => {
      cancelWait();
      cancelClick?.();
    };
  }, [isCompact, stage, hasSubmittedPrompt, isComposing, runKey]);

  const isDrawerMode = stage === 'building' && isCompact;

  return {
    /** Docked sidebar beside the book (wide screens only). */
    showDockedSidebar: stage === 'building' && !isCompact,
    /** Toggle badge, shown while the drawer is closed. */
    showToggleBadge: isDrawerMode && !isOpen,
    /** Drawer overlay. */
    isDrawerOpen: isDrawerMode && isOpen,
    /** Cursor gesture on the toggle badge / the drawer's close button. */
    openCursorPhase,
    closeCursorPhase,
    openDrawer: () => {
      cancelOpenCursorRef.current?.();
      setOpenRun(runKey);
    },
    closeDrawer: () => setOpenRun(null),
  };
}
