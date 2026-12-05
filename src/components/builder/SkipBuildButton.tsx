'use client';

import { SkipForward } from 'lucide-react';
import { useBuilderStore } from '@/store/useBuilderStore';
import { uiClasses } from '@/styles/uiClasses';

/**
 * "Skip Build" pill displayed across Landing, Orbital Setup, and Split-Screen
 * Build stages — hidden once the celebration begins. Positioned by
 * `BuildControlsDock`.
 */
export function SkipBuildButton() {
  const stage = useBuilderStore((state) => state.stage);
  const skipToFinale = useBuilderStore((state) => state.skipToFinale);

  if (stage === 'celebration' || stage === 'finale') return null;

  return (
    <button
      type="button"
      onClick={skipToFinale}
      aria-label="Skip build sequence to portfolio"
      className={`cursor-pointer border-white/12 bg-surface/75 text-text-muted hover:border-border-accent hover:text-text-primary ${uiClasses.roamingPill}`}
    >
      <span>Skip Build</span>
      <SkipForward className="h-3.5 w-3.5 text-accent" />
    </button>
  );
}
