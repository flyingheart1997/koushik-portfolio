'use client';

import { memo, useState } from 'react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { CAREER_EDGES, CAREER_NODES } from '@/data/bookDiagramsData';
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

export const CareerDiagramPage = memo(function CareerDiagramPage({
  side,
  phase,
  instant = false,
}: PageProps) {
  const emitPageSignal = useBuilderStore((state) => state.emitPageSignal);
  const [headingReady, setHeadingReady] = useState(false);

  const active = instant || phase >= 2;
  const drawEdges = instant || phase >= 3;

  return (
    <BookPage side={side} pageNumber={2} chapterLabel="Ch. I — Career Flow">
      {!active && (
        <div aria-hidden className="flex h-full flex-col gap-3">
          <PageHeaderSkeleton headingClass="h-6 w-2/3" />
          <FlowDiagramSkeleton
            nodes={CAREER_NODES}
            heightClass="flex-1 min-h-[380px]"
          />
        </div>
      )}

      {active && (
        <div className="flex h-full flex-col gap-3">
          <PageRevealBlock index={0} instant={instant} className="space-y-1 shrink-0">
            <p className="font-mono text-[10px] tracking-widest text-accent uppercase">
              02 / Progression Flow
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-text-primary tracking-tight">
              <LiveWrittenLine
                text="Engineering Growth Graph"
                visible
                instant={instant}
                charsPerSec={ANIMATION_TIMINGS.BOOK_HEADING_CPS}
                onComplete={() => setHeadingReady(true)}
              />
            </h2>
          </PageRevealBlock>

          <ReactFlowDiagram
            nodes={CAREER_NODES}
            edges={CAREER_EDGES}
            boxesActive={instant || headingReady}
            drawEdges={drawEdges}
            instant={instant}
            heightClass="flex-1 min-h-[380px]"
            onBoxesComplete={() => emitPageSignal('spread-1-right-boxes')}
            onEdgesComplete={() => emitPageSignal('spread-1-right-done')}
          />
        </div>
      )}
    </BookPage>
  );
});
