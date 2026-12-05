'use client';

import { memo, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { resumeData } from '@/data/resumeData';
import { useBuilderStore } from '@/store/useBuilderStore';
import { BookPage } from '../BookPage';
import { DirectChannelsSection } from '../DirectChannelsSection';
import { LiveWrittenLine } from '../LiveWrittenLine';
import { PageRevealBlock } from '../PageRevealBlock';
import {
  ContactCardSkeleton,
  ListItemSkeleton,
  ListSectionSkeleton,
  PageHeaderSkeleton,
  SectionLabelSkeleton,
} from '../skeleton/BookSkeletons';
import { SkeletonParagraph } from '../skeleton/Skeleton';

interface PageProps {
  side: 'left' | 'right' | 'single';
  phase: number;
  instant?: boolean;
}

export const ConnectPillarsPage = memo(function ConnectPillarsPage({
  side,
  phase,
  instant = false,
}: PageProps) {
  const geminus = resumeData.experience[1];
  const { architectureHighlights, profile } = resumeData;
  const emitPageSignal = useBuilderStore((state) => state.emitPageSignal);

  const contactChannels = profile.socials.filter((s) => s.type !== 'resume');
  const resumeLink = profile.socials.find((s) => s.type === 'resume');

  const [step, setStep] = useState(0);
  const [pillarIdx, setPillarIdx] = useState(0);
  const [channelIdx, setChannelIdx] = useState(0);
  const boxesSignaledRef = useRef(false);
  const doneSignaledRef = useRef(false);

  const active = instant || phase >= 2;
  const phaseChannels = instant || phase >= 3;

  const s = instant ? 99 : step;
  const visiblePillars = instant
    ? architectureHighlights.length
    : pillarIdx + 1;
  const visibleChannels = instant ? contactChannels.length : channelIdx + 1;
  const showResumeCard = instant || channelIdx >= contactChannels.length;

  useEffect(() => {
    if (instant && !boxesSignaledRef.current) {
      boxesSignaledRef.current = true;
      emitPageSignal('spread-3-right-boxes');
    }
    if (instant && !doneSignaledRef.current) {
      doneSignaledRef.current = true;
      emitPageSignal('spread-3-right-done');
    }
  }, [instant, emitPageSignal]);

  return (
    <BookPage
      side={side}
      pageNumber={6}
      chapterLabel="Ch. III — Pillars & Connect"
    >
      {!active && (
        <div aria-hidden className="space-y-4">
          <PageHeaderSkeleton headingClass="h-5 w-4/5" />
          <SkeletonParagraph lines={4} />
          <ListSectionSkeleton count={architectureHighlights.length} />
          <ChannelsSectionSkeleton count={contactChannels.length} />
        </div>
      )}

      {active && (
        <div className="space-y-4">
          <PageRevealBlock index={0} instant={instant} className="space-y-0.5">
            <p className="font-mono text-[10px] tracking-widest text-accent uppercase">
              06 / Geminus Tech &amp; Highlights
            </p>
            <h2 className="text-base sm:text-lg font-bold text-text-primary">
              <LiveWrittenLine
                text={`${geminus.company} (${geminus.period})`}
                visible
                instant={instant}
                charsPerSec={ANIMATION_TIMINGS.BOOK_HEADING_CPS}
                onComplete={() => setStep((v) => Math.max(v, 1))}
              />
            </h2>
          </PageRevealBlock>

          {s >= 1 ? (
            <PageRevealBlock index={1} instant={instant}>
              <p className="text-[11px] sm:text-xs text-text-muted leading-relaxed">
                <LiveWrittenLine
                  text={`${geminus.bullets[0].description} ${geminus.bullets[1].description}`}
                  visible
                  instant={instant}
                  charsPerSec={ANIMATION_TIMINGS.BOOK_BODY_CPS}
                  onComplete={() => setStep((v) => Math.max(v, 2))}
                />
              </p>
            </PageRevealBlock>
          ) : (
            <SkeletonParagraph lines={4} />
          )}

          {s >= 2 ? (
            <div className="border-t border-border-subtle pt-3.5 space-y-2.5">
              <p className="font-mono text-[10px] tracking-widest text-accent uppercase">
                6 Core Architecture Pillars
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
                {architectureHighlights
                  .slice(0, visiblePillars)
                  .map((item, idx) => (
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
                          if (idx + 1 < architectureHighlights.length) {
                            setPillarIdx((p) => Math.max(p, idx + 1));
                          } else if (!boxesSignaledRef.current) {
                            boxesSignaledRef.current = true;
                            emitPageSignal('spread-3-right-boxes');
                          }
                        }}
                      />
                    </PageRevealBlock>
                  ))}
                {architectureHighlights.slice(visiblePillars).map((item) => (
                  <ListItemSkeleton key={item} />
                ))}
              </div>
            </div>
          ) : (
            <ListSectionSkeleton count={architectureHighlights.length} />
          )}

          {phaseChannels ? (
            <DirectChannelsSection
              contactChannels={contactChannels}
              resumeLink={resumeLink}
              visibleCount={visibleChannels}
              showResumeCard={showResumeCard}
              instant={instant}
              onChannelComplete={(idx) =>
                setChannelIdx((c) => Math.max(c, idx + 1))
              }
              onResumeComplete={() => {
                if (!doneSignaledRef.current) {
                  doneSignaledRef.current = true;
                  emitPageSignal('spread-3-right-done');
                }
              }}
            />
          ) : (
            <ChannelsSectionSkeleton count={contactChannels.length} />
          )}
        </div>
      )}
    </BookPage>
  );
});

/** Placeholder for the contact grid and resume card. */
function ChannelsSectionSkeleton({ count }: { count: number }) {
  return (
    <div
      aria-hidden
      className="space-y-2.5 border-t border-border-subtle pt-3.5"
    >
      <SectionLabelSkeleton />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {Array.from({ length: count }, (_, i) => (
          <ContactCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
