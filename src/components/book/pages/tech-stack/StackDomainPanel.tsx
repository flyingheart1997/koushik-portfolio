'use client';

import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { LiveWrittenLine } from '@/components/book/LiveWrittenLine';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { ALL_DOMAINS_ID, TOOL_ROLES } from '@/data/techStackData';
import { cn } from '@/utils/cn';
import { SkeletonBlock } from '../../skeleton/Skeleton';
import type { SkillDomainWithMeta } from '@/utils/techStackHelpers';

interface StackDomainPanelProps {
  domain: SkillDomainWithMeta;
  activeFilterTag: string | null;
  onToggleSkill: (skill: string) => void;
  onSelectDomain: (id: string) => void;
  /** Finished page: every tool is shown at once with a light stagger. */
  instant: boolean;
  /** Fires once the last tool of this layer has been written. */
  onBuilt?: (domainId: string) => void;
}

/**
 * Deep-dive panel for one architecture layer. In live-build mode its tools are
 * written one after another; on a finished page they fade in with a stagger.
 * Remount per layer (`key={domain.id}`) so the build state resets.
 */
export function StackDomainPanel({
  domain,
  activeFilterTag,
  onToggleSkill,
  onSelectDomain,
  instant,
  onBuilt,
}: StackDomainPanelProps) {
  const [writtenCount, setWrittenCount] = useState(0);
  const visibleCount = instant ? domain.items.length : writtenCount + 1;

  const handleItemWritten = useCallback(
    (idx: number) => {
      setWrittenCount((prev) => Math.max(prev, idx + 1));
      if (idx + 1 >= domain.items.length) onBuilt?.(domain.id);
    },
    [domain.id, domain.items.length, onBuilt]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.22 }}
      className="space-y-2.5 rounded-xl border border-border-accent/45 bg-elevated/55 p-3"
    >
      <div className="flex items-start justify-between gap-2 border-b border-white/6 pb-2">
        <div className="space-y-0.5">
          <p className="font-mono text-[9.5px] font-semibold text-accent uppercase">
            Layer {domain.meta.layer} · {domain.label}
          </p>
          <p className="text-[10.5px] leading-snug text-text-muted">
            {domain.meta.summary}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectDomain(ALL_DOMAINS_ID)}
          className="shrink-0 cursor-pointer rounded border border-white/8 bg-primary-bg/60 px-2 py-0.5 font-mono text-[8.5px] text-text-muted hover:text-text-primary"
        >
          All
        </button>
      </div>

      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {domain.items.slice(0, visibleCount).map((item, idx) => {
          const isPrimary = domain.highlighted?.includes(item);
          const isSelected =
            activeFilterTag?.toLowerCase() === item.toLowerCase();

          return (
            <motion.button
              key={item}
              type="button"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -1.5 }}
              transition={{
                duration: ANIMATION_TIMINGS.BOOK_REVEAL_DURATION_SEC,
                delay: instant ? idx * 0.03 : 0,
              }}
              onClick={() => onToggleSkill(item)}
              className={cn(
                'w-full cursor-pointer space-y-0.5 rounded-lg border px-2.5 py-2 text-left transition-colors',
                isSelected
                  ? 'border-accent bg-accent/15 shadow-[0_0_16px_var(--accent-glow)]'
                  : isPrimary
                    ? 'border-border-accent/45 bg-elevated/60 hover:border-accent/70'
                    : 'border-white/[0.07] bg-primary-bg/50 hover:border-border-accent/45'
              )}
            >
              <div className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="inline-flex items-center gap-1.5 truncate font-semibold text-text-primary">
                  {isPrimary && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  )}
                  <span className="truncate">
                    <LiveWrittenLine
                      text={item}
                      visible
                      instant={instant}
                      charsPerSec={ANIMATION_TIMINGS.BOOK_BADGE_CPS}
                      onComplete={() => handleItemWritten(idx)}
                    />
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 rounded px-1.5 py-0.5 font-mono text-[8px] uppercase',
                    isPrimary
                      ? 'bg-accent/15 text-accent'
                      : 'bg-white/5 text-text-muted/80'
                  )}
                >
                  {isPrimary ? 'Core' : 'Prod'}
                </span>
              </div>
              <p className="truncate font-mono text-[9px] text-text-muted/85">
                {TOOL_ROLES[item] ?? 'Production engineering stack'}
              </p>
            </motion.button>
          );
        })}
        {domain.items.slice(visibleCount).map((item) => (
          <SkeletonBlock key={item} className="h-11.5 rounded-lg" />
        ))}
      </div>
    </motion.div>
  );
}
