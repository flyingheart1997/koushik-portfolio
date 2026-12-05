'use client';

import { memo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import {
  ANTARIS_DELIVERABLES,
  ANTARIS_PLATFORM_EDGES,
  ANTARIS_PLATFORM_NODES,
  ANTARIS_SUMMARY,
} from '@/data/bookDiagramsData';
import { resumeData } from '@/data/resumeData';
import { useBuilderStore } from '@/store/useBuilderStore';
import { BookPage } from '../BookPage';
import { LiveWrittenLine } from '../LiveWrittenLine';
import { PageRevealBlock } from '../PageRevealBlock';
import { FlowDiagramSkeleton } from '../diagram/FlowDiagramSkeleton';
import {
  ListItemSkeleton,
  ListSectionSkeleton,
  PageHeaderSkeleton,
} from '../skeleton/BookSkeletons';
import { SkeletonParagraph } from '../skeleton/Skeleton';
import { ReactFlowDiagram } from '../ReactFlowDiagram';

interface PageProps {
  side: 'left' | 'right' | 'single';
  phase: number;
  instant?: boolean;
}

export const AntarisCaseStudyPage = memo(function AntarisCaseStudyPage({
  side,
  phase,
  instant = false,
}: PageProps) {
  const antaris = resumeData.experience[0];
  const emitPageSignal = useBuilderStore((state) => state.emitPageSignal);

  const [headingDone, setHeadingDone] = useState(false);
  const [summaryDone, setSummaryDone] = useState(false);
  const [boxesDone, setBoxesDone] = useState(false);
  const [edgesDone, setEdgesDone] = useState(false);
  const [itemIdx, setItemIdx] = useState(0);

  const active = instant || phase >= 1;
  const visibleDeliverables = instant ? ANTARIS_DELIVERABLES.length : itemIdx + 1;

  return (
    <BookPage side={side} pageNumber={5} chapterLabel="Ch. III — Antaris Space">
      {!active && (
        <div aria-hidden className="space-y-3.5">
          <PageHeaderSkeleton headingClass="h-5 w-4/5" />
          <SkeletonParagraph lines={4} />
          <FlowDiagramSkeleton
            nodes={ANTARIS_PLATFORM_NODES}
            heightClass="h-[200px] sm:h-[240px]"
          />
          <ListSectionSkeleton count={ANTARIS_DELIVERABLES.length} />
        </div>
      )}

      {active && (
        <div className="space-y-3.5">
          <PageRevealBlock index={0} instant={instant} className="space-y-0.5">
            <p className="font-mono text-[10px] tracking-widest text-accent uppercase">
              05 / Space Software Platform
            </p>
            <h2 className="text-base sm:text-lg font-bold text-text-primary">
              <LiveWrittenLine
                text={`${antaris.company} (${antaris.period})`}
                visible
                instant={instant}
                charsPerSec={ANIMATION_TIMINGS.BOOK_HEADING_CPS}
                onComplete={() => setHeadingDone(true)}
              />
            </h2>
          </PageRevealBlock>

          {instant || headingDone ? (
            <PageRevealBlock index={1} instant={instant}>
              <p className="text-[11px] sm:text-xs text-text-muted leading-relaxed">
                <LiveWrittenLine
                  text={ANTARIS_SUMMARY}
                  visible
                  instant={instant}
                  charsPerSec={ANIMATION_TIMINGS.BOOK_BODY_CPS}
                  onComplete={() => setSummaryDone(true)}
                />
              </p>
            </PageRevealBlock>
          ) : (
            <SkeletonParagraph lines={4} />
          )}

          <ReactFlowDiagram
            nodes={ANTARIS_PLATFORM_NODES}
            edges={ANTARIS_PLATFORM_EDGES}
            boxesActive={instant || summaryDone}
            drawEdges={instant || boxesDone}
            instant={instant}
            heightClass="h-[200px] sm:h-[240px]"
            onBoxesComplete={() => setBoxesDone(true)}
            onEdgesComplete={() => setEdgesDone(true)}
          />

          {instant || edgesDone ? (
            <div className="border-t border-border-subtle pt-3.5 space-y-2.5">
              <p className="font-mono text-[10px] tracking-widest text-accent uppercase">
                Architecture &amp; Engineering Scope
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2.5">
                {ANTARIS_DELIVERABLES.slice(0, visibleDeliverables).map(
                  (item, idx) => (
                    <PageRevealBlock
                      key={item}
                      index={idx}
                      instant={instant}
                      hoverLift
                      className="flex items-start gap-1.5 rounded-md px-1.5 py-0.5 text-[11px] leading-snug text-text-primary transition-colors hover:bg-elevated/45"
                    >
                      <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                      <LiveWrittenLine
                        text={item}
                        visible
                        instant={instant}
                        charsPerSec={ANIMATION_TIMINGS.BOOK_BODY_CPS}
                        onComplete={() => {
                          if (idx + 1 < ANTARIS_DELIVERABLES.length) {
                            setItemIdx((i) => Math.max(i, idx + 1));
                          } else {
                            emitPageSignal('spread-3-left');
                          }
                        }}
                      />
                    </PageRevealBlock>
                  )
                )}
                {ANTARIS_DELIVERABLES.slice(visibleDeliverables).map((item) => (
                  <ListItemSkeleton key={item} />
                ))}
              </div>
            </div>
          ) : (
            <ListSectionSkeleton count={ANTARIS_DELIVERABLES.length} />
          )}
        </div>
      )}
    </BookPage>
  );
});
