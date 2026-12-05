'use client';

import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Layers, X } from 'lucide-react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { ALL_DOMAINS_ID } from '@/data/techStackData';
import { useBuilderStore } from '@/store/useBuilderStore';
import {
  findSkillDomainByTool,
  getSkillDomainsWithMeta,
  getTotalSkillCount,
} from '@/utils/techStackHelpers';
import { BookPage } from '../BookPage';
import { LiveWrittenLine } from '../LiveWrittenLine';
import { PageHeaderSkeleton } from '../skeleton/BookSkeletons';
import { SkeletonBlock } from '../skeleton/Skeleton';
import { playbackSetTimeout } from '@/utils/playbackClock';
import { StackConstellationCanvas } from './tech-stack/StackConstellationCanvas';
import { StackMarqueeRibbon } from './tech-stack/StackMarqueeRibbon';
import { StackSpotlightGrid } from './tech-stack/StackSpotlightGrid';

/** Same footprint as the live capability constellation. */
const CONSTELLATION_SKELETON_CLASS = 'h-39 sm:h-42 w-full';

interface PageProps {
  side: 'left' | 'right' | 'single';
  phase: number;
  instant?: boolean;
}

/**
 * Page 03 coordinator composing the animated capability pentagon,
 * core layer spotlight grid, and 32-tool live marquee ribbon.
 */
export const TechStackPage = memo(function TechStackPage({
  side,
  phase,
  instant = false,
}: PageProps) {
  const activeFilterTag = useBuilderStore((state) => state.activeFilterTag);
  const setActiveFilterTag = useBuilderStore(
    (state) => state.setActiveFilterTag
  );
  const emitPageSignal = useBuilderStore((state) => state.emitPageSignal);

  const domains = useMemo(() => getSkillDomainsWithMeta(), []);
  const totalTools = useMemo(() => getTotalSkillCount(domains), [domains]);
  const totalCoreTools = useMemo(
    () => domains.reduce((sum, d) => sum + (d.highlighted?.length ?? 0), 0),
    [domains]
  );

  const [headingDone, setHeadingDone] = useState(false);
  const [typedCoreCount, setTypedCoreCount] = useState(0);
  const [selectedDomainId, setSelectedDomainId] =
    useState<string>(ALL_DOMAINS_ID);
  // Live-build tour: index of the layer currently being written (== domains.length when done)
  const [tourIndex, setTourIndex] = useState(0);
  const [builtDomainId, setBuiltDomainId] = useState<string | null>(null);

  const active = instant || phase >= 1;
  const visibleCoreCount = instant
    ? totalCoreTools
    : headingDone
      ? typedCoreCount + 1
      : 0;
  const typingComplete = instant || typedCoreCount >= totalCoreTools;
  const tourRunning =
    !instant && typingComplete && tourIndex < domains.length;
  const tourComplete = instant || (typingComplete && !tourRunning);
  const activeDomainId = tourRunning
    ? domains[tourIndex].id
    : selectedDomainId;

  const handleSelectDomain = useCallback(
    (id: string) => {
      if (!tourRunning) setSelectedDomainId(id);
    },
    [tourRunning]
  );

  // Once the overview is written, each layer tab is selected in turn and its
  // section is written; advance after the last tool lands plus a short hold.
  useEffect(() => {
    if (!tourRunning || builtDomainId !== domains[tourIndex].id) return;
    return playbackSetTimeout(
      () => setTourIndex((i) => i + 1),
      ANIMATION_TIMINGS.STACK_TOUR_LAYER_HOLD_MS
    );
  }, [builtDomainId, domains, tourIndex, tourRunning]);

  useEffect(() => {
    if (!instant && typingComplete && !tourRunning) {
      emitPageSignal('spread-2-left');
    }
  }, [emitPageSignal, instant, tourRunning, typingComplete]);

  const handleToggleSkill = useCallback(
    (skill: string) => {
      const same = activeFilterTag?.toLowerCase() === skill.toLowerCase();
      setActiveFilterTag(same ? null : skill);
    },
    [activeFilterTag, setActiveFilterTag]
  );

  const handleSkillTyped = useCallback(
    (globalIdx: number) => {
      const nextCount = globalIdx + 1;
      setTypedCoreCount((prev) => Math.max(prev, nextCount));
    },
    []
  );

  const selectedDomain = findSkillDomainByTool(domains, activeFilterTag);

  return (
    <BookPage side={side} pageNumber={3} chapterLabel="Ch. II — Tech Matrix">
      {!active && (
        <div aria-hidden className="space-y-2.5">
          <PageHeaderSkeleton headingClass="h-6 w-3/4" />
          <SkeletonBlock className={CONSTELLATION_SKELETON_CLASS} />
          <StackGridSkeleton />
          <SkeletonBlock className="h-8 rounded-lg" />
        </div>
      )}

      {active && (
        <div className="space-y-2.5">
          {/* Header + Layer Readout */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-0.5">
              <p className="font-mono text-[10px] tracking-widest text-accent uppercase">
                03 / Core Technologies
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-text-primary tracking-tight">
                <LiveWrittenLine
                  text="Engineering Stack Matrix"
                  visible
                  instant={instant}
                  charsPerSec={ANIMATION_TIMINGS.BOOK_HEADING_CPS}
                  onComplete={() => setHeadingDone(true)}
                />
              </h2>
            </div>

            <span className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-full border border-border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[9px] font-medium text-accent">
              <Layers className="h-2.5 w-2.5" />
              <span>
                {domains.length} Layers · {totalTools} Tools
              </span>
            </span>
          </div>

          {/* Interactive 5-Axis Capability Topology */}
          {instant || headingDone ? (
            <StackConstellationCanvas
              domains={domains}
              selectedDomainId={activeDomainId}
              onSelectDomain={handleSelectDomain}
              instant={instant}
            />
          ) : (
            <SkeletonBlock className={CONSTELLATION_SKELETON_CLASS} />
          )}

          {/* Layer Switcher & Focused / Overview Stack Grid */}
          {instant || headingDone ? (
            <StackSpotlightGrid
              domains={domains}
              selectedDomainId={activeDomainId}
              onSelectDomain={handleSelectDomain}
              activeFilterTag={activeFilterTag}
              onToggleSkill={handleToggleSkill}
              visibleCount={visibleCoreCount}
              typingComplete={typingComplete}
              interactive={tourComplete}
              instant={instant}
              onSkillTyped={handleSkillTyped}
              onDomainBuilt={setBuiltDomainId}
            />
          ) : (
            <StackGridSkeleton />
          )}

          {/* Continuous Live Stack Marquee */}
          {tourComplete ? (
            <StackMarqueeRibbon
              domains={domains}
              activeFilterTag={activeFilterTag}
              onToggleSkill={handleToggleSkill}
            />
          ) : (
            <SkeletonBlock className="h-8 rounded-lg" />
          )}

          {/* Blueprint Sync Trace Footer */}
          <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-1.5 text-[9.5px] font-mono">
            {activeFilterTag && selectedDomain ? (
              <>
                <span className="truncate text-text-primary">
                  <span className="text-accent font-semibold">Trace:</span>{' '}
                  {activeFilterTag} → {selectedDomain.meta.archLayer}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveFilterTag(null)}
                  className="inline-flex shrink-0 items-center gap-1 rounded border border-border-accent/50 bg-accent/10 px-1.5 py-0.5 text-[8.5px] text-accent hover:bg-accent/20 cursor-pointer"
                >
                  <span>Clear</span>
                  <X className="h-2.5 w-2.5" />
                </button>
              </>
            ) : (
              <>
                <span className="text-text-muted">
                  Select any layer or scrolling tool
                </span>
                <span className="text-accent/85 shrink-0">Blueprint Sync →</span>
              </>
            )}
          </div>
        </div>
      )}
    </BookPage>
  );
});

/** Tabs row plus layer cards, mirroring the overview before it is built. */
function StackGridSkeleton() {
  return (
    <div aria-hidden className="space-y-2">
      <SkeletonBlock className="h-8 rounded-lg" />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <SkeletonBlock className="h-20 sm:col-span-2" />
        <SkeletonBlock className="h-20" />
        <SkeletonBlock className="h-20" />
      </div>
    </div>
  );
}
