'use client';

import { memo, useState } from 'react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import {
  FRONTEND_ARCH_EDGES,
  FRONTEND_ARCH_NODES,
  SKILL_TO_ARCH_NODE,
} from '@/data/bookDiagramsData';
import { useBuilderStore } from '@/store/useBuilderStore';
import { BookPage } from '../BookPage';
import { LiveWrittenLine } from '../LiveWrittenLine';
import { PageRevealBlock } from '../PageRevealBlock';
import { FlowDiagramSkeleton } from '../diagram/FlowDiagramSkeleton';
import { PageHeaderSkeleton } from '../skeleton/BookSkeletons';
import { ReactFlowDiagram } from '../ReactFlowDiagram';

interface PageProps {
  side: 'left' | 'right' | 'single';
  phase: number;
  instant?: boolean;
}

export const ArchitectureDiagramPage = memo(function ArchitectureDiagramPage({
  side,
  phase,
  instant = false,
}: PageProps) {
  const emitPageSignal = useBuilderStore((state) => state.emitPageSignal);
  const activeFilterTag = useBuilderStore((state) => state.activeFilterTag);
  const [headingReady, setHeadingReady] = useState(false);

  const highlightedNodeId = activeFilterTag
    ? (SKILL_TO_ARCH_NODE[activeFilterTag.toLowerCase()] ?? null)
    : null;

  const active = instant || phase >= 2;
  const drawEdges = instant || phase >= 3;

  return (
    <BookPage
      side={side}
      pageNumber={4}
      chapterLabel="Ch. II — System Blueprint"
    >
      {!active && (
        <div aria-hidden className="flex h-full flex-col gap-3">
          <PageHeaderSkeleton headingClass="h-6 w-2/3" />
          <FlowDiagramSkeleton
            nodes={FRONTEND_ARCH_NODES}
            heightClass="flex-1 min-h-[340px]"
          />
        </div>
      )}

      {active && (
        <div className="flex h-full flex-col gap-3">
          <PageRevealBlock index={0} instant={instant} className="space-y-1 shrink-0">
            <p className="font-mono text-[10px] tracking-widest text-accent uppercase">
              04 / System Blueprint
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-text-primary tracking-tight">
              <LiveWrittenLine
                text="Frontend System Architecture"
                visible
                instant={instant}
                charsPerSec={ANIMATION_TIMINGS.BOOK_HEADING_CPS}
                onComplete={() => setHeadingReady(true)}
              />
            </h2>
          </PageRevealBlock>

          <ReactFlowDiagram
            nodes={FRONTEND_ARCH_NODES}
            edges={FRONTEND_ARCH_EDGES}
            boxesActive={instant || headingReady}
            drawEdges={drawEdges}
            instant={instant}
            heightClass="flex-1 min-h-[340px]"
            highlightedNodeId={highlightedNodeId}
            onBoxesComplete={() => emitPageSignal('spread-2-right-boxes')}
            onEdgesComplete={() => emitPageSignal('spread-2-right-done')}
          />
        </div>
      )}
    </BookPage>
  );
});
