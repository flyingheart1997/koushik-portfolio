'use client';

import { useEffect, useRef } from 'react';
import { useBuilderStore } from '@/store/useBuilderStore';
import { runBuildSequence } from '@/utils/buildSequenceRunner';

/**
 * Orchestrates the unhurried cinematic AI-builder sequence with AbortController
 * cleanup and automatic reduced-motion fallback.
 */
export function useBuildSequence() {
  const runKey = useBuilderStore((state) => state.runKey);
  const hasCheckedReducedMotion = useRef(false);

  useEffect(() => {
    if (!hasCheckedReducedMotion.current) {
      hasCheckedReducedMotion.current = true;
      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        useBuilderStore.getState().jumpToFinaleForReducedMotion();
        return;
      }
    }

    if (useBuilderStore.getState().stage === 'finale') return;

    const controller = new AbortController();
    void runBuildSequence(controller.signal);

    return () => {
      controller.abort();
    };
  }, [runKey]);
}
