'use client';

import type { SkillDomainWithMeta } from '@/utils/techStackHelpers';
import { cn } from '@/utils/cn';

interface StackMarqueeRibbonProps {
  domains: SkillDomainWithMeta[];
  activeFilterTag: string | null;
  onToggleSkill: (skill: string) => void;
}

/**
 * Continuous 60fps marquee ticker showcasing all 32 stack tools with pause-on-hover
 * and click-to-trace highlighting across Page 04 System Blueprint.
 */
export function StackMarqueeRibbon({
  domains,
  activeFilterTag,
  onToggleSkill,
}: StackMarqueeRibbonProps) {
  const allTools = domains.flatMap((d) =>
    d.items.map((item) => ({
      name: item,
      isCore: d.highlighted?.includes(item) ?? false,
    }))
  );

  const doubled = [...allTools, ...allTools];

  return (
    <div className="relative overflow-hidden rounded-lg border border-white/[0.06] bg-primary-bg/65 py-1.5">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-book-paper to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-book-paper to-transparent"
      />

      <div className="tech-marquee-track items-center gap-2 px-2">
        {doubled.map((tool, index) => {
          const isSelected =
            activeFilterTag?.toLowerCase() === tool.name.toLowerCase();
          return (
            <button
              key={`${tool.name}-${index}`}
              type="button"
              onClick={() => onToggleSkill(tool.name)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9.5px] transition-colors cursor-pointer',
                isSelected
                  ? 'border-accent bg-accent text-primary-bg font-semibold'
                  : tool.isCore
                    ? 'border-border-accent/45 bg-accent/10 text-text-primary hover:border-accent'
                    : 'border-white/[0.06] bg-elevated/60 text-text-muted hover:text-text-primary'
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  isSelected
                    ? 'bg-primary-bg'
                    : tool.isCore
                      ? 'bg-accent'
                      : 'bg-text-muted/40'
                )}
              />
              <span>{tool.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
