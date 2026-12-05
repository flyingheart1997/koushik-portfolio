'use client';

import { memo, useCallback, useState } from 'react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { resumeData } from '@/data/resumeData';
import { useBuilderStore } from '@/store/useBuilderStore';
import { uiClasses } from '@/styles/uiClasses';
import { BookPage } from '../BookPage';
import { LiveWrittenLine } from '../LiveWrittenLine';
import { PageRevealBlock } from '../PageRevealBlock';
import { EducationCard } from '../summary/EducationCard';
import {
  AwardCardSkeleton,
  EducationCardSkeleton,
  PageHeaderSkeleton,
  SectionLabelSkeleton,
} from '../skeleton/BookSkeletons';
import { SkeletonLine, SkeletonParagraph } from '../skeleton/Skeleton';
import { RecognitionCard } from '../summary/RecognitionCard';

interface PageProps {
  side: 'left' | 'right' | 'single';
  phase: number;
  instant?: boolean;
}

/** Step at which the "Recognition" label starts typing (after eyebrow, heading, body). */
const RECOGNITION_LABEL_STEP = 3;

export const SummaryPage = memo(function SummaryPage({
  side,
  phase,
  instant = false,
}: PageProps) {
  const { profile, recognition, education } = resumeData;
  const emitPageSignal = useBuilderStore((state) => state.emitPageSignal);
  const [step, setStep] = useState(0);

  const advanceTo = useCallback(
    (next: number) => setStep((v) => Math.max(v, next)),
    []
  );

  const active = instant || phase >= 1;
  const s = instant ? Number.MAX_SAFE_INTEGER : step;
  // Recognition cards occupy steps 4..(3 + n); education follows them.
  const educationLabelStep = RECOGNITION_LABEL_STEP + 1 + recognition.length;

  return (
    <BookPage side={side} pageNumber={1} chapterLabel="Ch. I — Overview">
      {!active && (
        <div aria-hidden className="space-y-5">
          <PageHeaderSkeleton />
          <SkeletonParagraph lines={6} />
          <SummarySectionSkeleton cards={recognition.length} />
          <SummarySectionSkeleton education />
        </div>
      )}

      {active && (
        <div className="space-y-5">
          <PageRevealBlock index={0} instant={instant} className="space-y-1">
            <p className={uiClasses.pageEyebrow}>
              <LiveWrittenLine
                text="01 / Executive Summary"
                visible
                instant={instant}
                charsPerSec={ANIMATION_TIMINGS.BOOK_HEADING_CPS}
                onComplete={() => advanceTo(1)}
              />
            </p>
            {s >= 1 ? (
              <h2 className={uiClasses.pageHeading}>
                <LiveWrittenLine
                  text="Architecting Scalable Frontend Systems"
                  visible
                  instant={instant}
                  charsPerSec={ANIMATION_TIMINGS.BOOK_HEADING_CPS}
                  onComplete={() => advanceTo(2)}
                />
              </h2>
            ) : (
              <SkeletonLine className="h-6 w-3/4 rounded-lg" />
            )}
          </PageRevealBlock>

          {s >= 2 ? (
            <PageRevealBlock index={1} instant={instant}>
              <p className="text-xs sm:text-[13px] text-text-muted leading-relaxed">
                <LiveWrittenLine
                  text={profile.summary}
                  visible
                  instant={instant}
                  charsPerSec={ANIMATION_TIMINGS.BOOK_SUMMARY_BODY_CPS}
                  onComplete={() => advanceTo(RECOGNITION_LABEL_STEP)}
                />
              </p>
            </PageRevealBlock>
          ) : (
            <SkeletonParagraph lines={6} />
          )}

          {s >= RECOGNITION_LABEL_STEP ? (
            <section className="space-y-2.5 border-t border-border-subtle pt-4">
              <p className={uiClasses.pageEyebrow}>
                <LiveWrittenLine
                  text="Recognition"
                  visible
                  instant={instant}
                  charsPerSec={ANIMATION_TIMINGS.BOOK_HEADING_CPS}
                  onComplete={() => advanceTo(RECOGNITION_LABEL_STEP + 1)}
                />
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {recognition.map((item, idx) =>
                  s >= RECOGNITION_LABEL_STEP + 1 + idx ? (
                    <RecognitionCard
                      key={item.id}
                      item={item}
                      position={idx + 1}
                      revealIndex={2 + idx}
                      instant={instant}
                      onComplete={() =>
                        advanceTo(RECOGNITION_LABEL_STEP + 2 + idx)
                      }
                    />
                  ) : (
                    <AwardCardSkeleton key={item.id} />
                  )
                )}
              </div>
            </section>
          ) : (
            <SummarySectionSkeleton cards={recognition.length} />
          )}

          {s >= educationLabelStep ? (
            <section className="space-y-2.5 border-t border-border-subtle pt-4">
              <p className={uiClasses.pageEyebrow}>
                <LiveWrittenLine
                  text="Education"
                  visible
                  instant={instant}
                  charsPerSec={ANIMATION_TIMINGS.BOOK_HEADING_CPS}
                  onComplete={() => advanceTo(educationLabelStep + 1)}
                />
              </p>

              {s >= educationLabelStep + 1 ? (
                <EducationCard
                  education={education}
                  revealIndex={2 + recognition.length}
                  instant={instant}
                  stage={s - (educationLabelStep + 1)}
                  onDegreeComplete={() => advanceTo(educationLabelStep + 2)}
                  onInstitutionComplete={() => {
                    advanceTo(educationLabelStep + 3);
                    emitPageSignal('spread-1-left');
                  }}
                />
              ) : (
                <EducationCardSkeleton />
              )}
            </section>
          ) : (
            <SummarySectionSkeleton education />
          )}
        </div>
      )}
    </BookPage>
  );
});

/** Placeholder for a whole Recognition (award cards) or Education section. */
function SummarySectionSkeleton({
  cards = 0,
  education = false,
}: {
  cards?: number;
  education?: boolean;
}) {
  return (
    <section
      aria-hidden
      className="space-y-2.5 border-t border-border-subtle pt-4"
    >
      <SectionLabelSkeleton />
      {education ? (
        <EducationCardSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {Array.from({ length: cards }, (_, i) => (
            <AwardCardSkeleton key={i} />
          ))}
        </div>
      )}
    </section>
  );
}
