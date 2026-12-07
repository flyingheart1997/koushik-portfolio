'use client';

import type { ComponentType } from 'react';
import { useBuilderStore } from '@/store/useBuilderStore';
import { BACK_COVER_SPREAD, type ContentSpread } from '@/utils/spreadModel';
import { BackCover } from '../BackCover';
import { BookCover } from '../BookCover';
import { AntarisCaseStudyPage } from '../pages/AntarisCaseStudyPage';
import { ArchitectureDiagramPage } from '../pages/ArchitectureDiagramPage';
import { CareerDiagramPage } from '../pages/CareerDiagramPage';
import { ConnectPillarsPage } from '../pages/ConnectPillarsPage';
import { SummaryPage } from '../pages/SummaryPage';
import { TechStackPage } from '../pages/TechStackPage';

export type PageSide = 'left' | 'right';

interface ChapterPageProps {
  side: PageSide;
  phase: number;
  instant?: boolean;
}

const LEFT_PAGES: Record<ContentSpread, ComponentType<ChapterPageProps>> = {
  1: SummaryPage,
  2: TechStackPage,
  3: AntarisCaseStudyPage,
};

const RIGHT_PAGES: Record<ContentSpread, ComponentType<ChapterPageProps>> = {
  1: CareerDiagramPage,
  2: ArchitectureDiagramPage,
  3: ConnectPillarsPage,
};

interface SpreadPageProps {
  spread: number;
  side: PageSide;
  onOpenBook: () => void;
}

/**
 * One physical page of the book, looked up by spread and side. Pages that
 * don't exist (the left of the front cover, the right of the back cover)
 * render nothing at all, so no blank sheet can ever appear.
 */
export function SpreadPage({ spread, side, onOpenBook }: SpreadPageProps) {
  const stage = useBuilderStore((state) => state.stage);
  const builtSpreadCount = useBuilderStore((state) => state.builtSpreadCount);
  const phase = useBuilderStore(
    (state) => state.spreadPhase[spread as ContentSpread] ?? 0
  );

  if (spread === 0) {
    return side === 'right' ? (
      <BookCover canOpen={builtSpreadCount >= 1} onOpenBook={onOpenBook} />
    ) : null;
  }
  // The back cover is the reverse of the last leaf, so it sits on the left.
  if (spread === BACK_COVER_SPREAD) {
    return side === 'left' ? <BackCover side="left" /> : null;
  }

  const Page = (side === 'left' ? LEFT_PAGES : RIGHT_PAGES)[
    spread as ContentSpread
  ];
  const instant = stage === 'finale' || spread < builtSpreadCount;
  return <Page side={side} phase={phase} instant={instant} />;
}
