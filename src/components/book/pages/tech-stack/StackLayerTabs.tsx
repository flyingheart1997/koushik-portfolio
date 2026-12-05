'use client';

import { motion } from 'framer-motion';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { ALL_DOMAINS_ID } from '@/data/techStackData';
import { useSlidingIndicator } from '@/hooks/useSlidingIndicator';
import type { SkillDomainWithMeta } from '@/utils/techStackHelpers';
import { cn } from '@/utils/cn';
import { SkeletonLine } from '../../skeleton/Skeleton';

interface StackLayerTabsProps {
  domains: SkillDomainWithMeta[];
  /** How many layer tabs (after "All") are built so far. */
  visibleDomainCount: number;
  selectedDomainId: string;
  onSelectDomain: (id: string) => void;
  /** False while the live build tour drives the selection. */
  interactive: boolean;
  instant: boolean;
}

/**
 * Layer switcher whose chips are built one by one alongside their overview
 * cards and share a single gliding accent pill isolated per page instance.
 */
export function StackLayerTabs({
  domains,
  visibleDomainCount,
  selectedDomainId,
  onSelectDomain,
  interactive,
  instant,
}: StackLayerTabsProps) {
  const { containerRef, registerItem, rect } =
    useSlidingIndicator(selectedDomainId);

  const tabs = [
    { id: ALL_DOMAINS_ID, label: 'All' },
    ...domains
      .slice(0, visibleDomainCount)
      .map((dom) => ({ id: dom.id, label: dom.meta.shortLabel })),
  ];

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="Technology layers"
      className="relative flex flex-wrap items-center gap-1 rounded-lg border border-white/6 bg-primary-bg/55 p-1"
    >
      {rect && (
        <motion.span
          aria-hidden
          initial={false}
          animate={{
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height,
          }}
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          className="pointer-events-none absolute top-0 left-0 z-0 rounded-md bg-accent shadow-[0_0_12px_var(--accent-glow)]"
        />
      )}

      {tabs.map((tab) => {
        const isActive = selectedDomainId === tab.id;
        return (
          <motion.button
            key={tab.id}
            ref={registerItem(tab.id)}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={!interactive}
            initial={instant ? false : { opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: ANIMATION_TIMINGS.BOOK_REVEAL_DURATION_SEC,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={() =>
              onSelectDomain(isActive ? ALL_DOMAINS_ID : tab.id)
            }
            className={cn(
              'relative z-10 rounded-md border px-2.5 py-0.5 font-mono text-[9px] transition-colors enabled:cursor-pointer',
              isActive
                ? 'border-transparent bg-transparent font-semibold text-primary-bg'
                : 'border-white/8 bg-elevated/40 text-text-muted hover:border-border-accent/50 hover:text-text-primary'
            )}
          >
            {tab.label}
          </motion.button>
        );
      })}

      {/* Layers not built yet appear as ghost pills */}
      {!instant &&
        domains.slice(visibleDomainCount).map((dom) => (
          <SkeletonLine key={dom.id} className="h-5 w-14 rounded-md" />
        ))}
    </div>
  );
}
