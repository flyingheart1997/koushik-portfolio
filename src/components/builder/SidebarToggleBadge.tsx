'use client';

import { PanelLeftOpen, Sparkles } from 'lucide-react';
import { useBuilderStore, type CursorPhase } from '@/store/useBuilderStore';
import { uiClasses } from '@/styles/uiClasses';
import { cn } from '@/utils/cn';
import { AnimatedCursor } from './AnimatedCursor';

const TOTAL_SPREADS = 3;

interface SidebarToggleBadgeProps {
  onOpen: () => void;
  /** Animated cursor gesture, when the badge is being clicked automatically. */
  cursorPhase: CursorPhase;
}

/**
 * Corner pill shown on compact screens after the build sidebar folds away.
 * Tapping it opens the AI session as a drawer over the book.
 */
export function SidebarToggleBadge({ onOpen, cursorPhase }: SidebarToggleBadgeProps) {
  const completedSpreadCount = useBuilderStore((state) => state.completedSpreadCount);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Show AI build sidebar"
      className={cn(
        'pointer-events-auto fixed bottom-5 left-5 z-50 cursor-pointer',
        uiClasses.roamingPill,
        'border-border-accent/55 bg-surface/85 text-text-primary hover:border-accent'
      )}
    >
      <Sparkles className="h-3.5 w-3.5 text-accent" />
      <span className="font-mono text-[11px]">
        AI Session · {completedSpreadCount}/{TOTAL_SPREADS}
      </span>
      <PanelLeftOpen className="h-3.5 w-3.5 text-accent" />
      <AnimatedCursor phase={cursorPhase} />
    </button>
  );
}
