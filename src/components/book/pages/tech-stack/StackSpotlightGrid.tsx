'use client';

import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { ALL_DOMAINS_ID } from '@/data/techStackData';
import { LiveWrittenLine } from '@/components/book/LiveWrittenLine';
import type { SkillDomainWithMeta } from '@/utils/techStackHelpers';
import { cn } from '@/utils/cn';
import { SkeletonBlock, SkeletonLine } from '../../skeleton/Skeleton';
import { StackDomainPanel } from './StackDomainPanel';
import { StackLayerTabs } from './StackLayerTabs';

interface StackSpotlightGridProps {
  domains: SkillDomainWithMeta[];
  selectedDomainId: string;
  onSelectDomain: (id: string) => void;
  activeFilterTag: string | null;
  onToggleSkill: (skill: string) => void;
  visibleCount: number;
  /** All overview core chips have been written. */
  typingComplete: boolean;
  /** Tabs, headers and chips accept clicks (false while the live tour runs). */
  interactive: boolean;
  instant: boolean;
  onSkillTyped: (globalIdx: number) => void;
  onDomainBuilt?: (domainId: string) => void;
}

/**
 * Renders either the compact 5-domain core overview cards OR a deep-dive
 * animated skill spectrum for the selected architecture layer.
 */
export function StackSpotlightGrid({
  domains,
  selectedDomainId,
  onSelectDomain,
  activeFilterTag,
  onToggleSkill,
  visibleCount,
  typingComplete,
  interactive,
  instant,
  onSkillTyped,
  onDomainBuilt,
}: StackSpotlightGridProps) {
  const focusedDomain =
    selectedDomainId !== ALL_DOMAINS_ID
      ? domains.find((d) => d.id === selectedDomainId)
      : undefined;

  // Overview is "settled" once fully written; remounting it (after a layer
  // detail view) must not retype or re-animate everything.
  const overviewSettled = instant || typingComplete;

  // Cumulative core-tool offset per layer, so each layer card (and its tab)
  // appears exactly when its first chip starts being written.
  const coreOffsets = useMemo(
    () =>
      domains.reduce<number[]>((acc, dom, idx) => {
        const prevTotal =
          idx === 0 ? 0 : acc[idx - 1] + (domains[idx - 1].highlighted?.length ?? 0);
        acc.push(prevTotal);
        return acc;
      }, []),
    [domains]
  );

  const shownDomainCount = instant
    ? domains.length
    : coreOffsets.filter((offset) => visibleCount > offset).length;

  return (
    <div className="space-y-2">
      {/* Layer tabs appear one by one, in step with their overview cards */}
      {instant || visibleCount > 0 ? (
        <StackLayerTabs
          domains={domains}
          visibleDomainCount={shownDomainCount}
          selectedDomainId={selectedDomainId}
          onSelectDomain={onSelectDomain}
          interactive={interactive}
          instant={instant}
        />
      ) : (
        <SkeletonBlock className="h-8 rounded-lg" />
      )}

      <AnimatePresence mode="wait">
        {focusedDomain ? (
          <StackDomainPanel
            key={`focus-${focusedDomain.id}`}
            domain={focusedDomain}
            activeFilterTag={activeFilterTag}
            onToggleSkill={onToggleSkill}
            onSelectDomain={onSelectDomain}
            instant={instant}
            onBuilt={onDomainBuilt}
          />
        ) : (
          <motion.div
            key="overview-grid"
            initial={overviewSettled ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-2"
          >
            {domains.map((category, catIdx) => {
              const coreItems = category.items.filter((item) =>
                category.highlighted?.includes(item)
              );
              if (catIdx >= shownDomainCount) {
                return (
                  <SkeletonBlock
                    key={category.id}
                    className={cn(
                      'h-20',
                      category.id === 'frontend' && 'sm:col-span-2'
                    )}
                  />
                );
              }
              const offset = coreOffsets[catIdx];

              return (
                <motion.div
                  key={category.id}
                  initial={overviewSettled ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: ANIMATION_TIMINGS.BOOK_REVEAL_DURATION_SEC,
                  }}
                  className={cn(
                    'rounded-lg border border-white/[0.07] bg-elevated/45 px-2.5 py-2 space-y-1.5 transition-colors hover:border-border-accent/45',
                    category.id === 'frontend' && 'sm:col-span-2'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        interactive && onSelectDomain(category.id)
                      }
                      className={cn(
                        'font-mono text-[9.5px] font-semibold tracking-wider text-accent uppercase hover:underline',
                        interactive ? 'cursor-pointer' : 'cursor-default'
                      )}
                    >
                      {category.meta.layer} · {category.meta.shortLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        interactive && onSelectDomain(category.id)
                      }
                      className="font-mono text-[8.5px] text-text-muted/80 hover:text-accent cursor-pointer"
                    >
                      {category.items.length} tools →
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {coreItems.map((item, idx) => {
                      const globalIdx = offset + idx;
                      const visible = overviewSettled || globalIdx < visibleCount;
                      if (!visible) {
                        return (
                          <SkeletonLine
                            key={item}
                            className="h-5 w-16 rounded"
                          />
                        );
                      }

                      const isSelected =
                        activeFilterTag?.toLowerCase() === item.toLowerCase();

                      return (
                        <motion.button
                          key={item}
                          type="button"
                          whileHover={
                            interactive ? { y: -1, scale: 1.03 } : undefined
                          }
                          onClick={() => onToggleSkill(item)}
                          className={cn(
                            'inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer',
                            isSelected
                              ? 'border-accent bg-accent text-primary-bg font-semibold shadow-[0_0_10px_var(--accent-glow)]'
                              : 'border-border-accent/55 bg-accent/10 text-text-primary hover:bg-accent/20'
                          )}
                        >
                          <LiveWrittenLine
                            text={item}
                            visible
                            instant={overviewSettled}
                            charsPerSec={ANIMATION_TIMINGS.BOOK_BADGE_CPS}
                            onComplete={() => onSkillTyped(globalIdx)}
                          />
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
