'use client';

import { CalendarDays, GraduationCap } from 'lucide-react';
import { motion } from 'framer-motion';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { uiClasses } from '@/styles/uiClasses';
import type { EducationItem } from '@/types/portfolio';
import { cn } from '@/utils/cn';
import { parseCgpa } from '@/utils/educationHelpers';
import { LiveWrittenLine } from '../LiveWrittenLine';
import { PageRevealBlock } from '../PageRevealBlock';

interface EducationCardProps {
  education: EducationItem;
  revealIndex: number;
  instant: boolean;
  /** Typing progress: 0 = degree typing, 1 = institution typing, 2 = all typed. */
  stage: number;
  onDegreeComplete: () => void;
  onInstitutionComplete: () => void;
}

/**
 * Education tile: degree and institution on the left, with the CGPA presented
 * as a compact score badge on the right.
 */
export function EducationCard({
  education,
  revealIndex,
  instant,
  stage,
  onDegreeComplete,
  onInstitutionComplete,
}: EducationCardProps) {
  const cgpa = parseCgpa(education.cgpa);
  const showDetails = instant || stage >= 1;
  const showScore = instant || stage >= 2;

  return (
    <PageRevealBlock
      index={revealIndex}
      instant={instant}
      hoverLift
      className={cn(uiClasses.bookCard, 'flex items-stretch gap-3 p-3')}
    >
      <span className={cn(uiClasses.iconBadge, 'h-9 w-9 self-start')}>
        <GraduationCap className="h-4.5 w-4.5" />
      </span>

      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-[13px] leading-snug font-semibold text-text-primary">
          <LiveWrittenLine
            text={education.degree}
            visible
            instant={instant}
            reserveSpace
            charsPerSec={ANIMATION_TIMINGS.BOOK_BODY_CPS}
            onComplete={onDegreeComplete}
          />
        </p>
        <p className="text-[11.5px] leading-snug text-text-muted">
          {showDetails && (
            <LiveWrittenLine
              text={education.institution}
              visible
              instant={instant}
              reserveSpace
              charsPerSec={ANIMATION_TIMINGS.BOOK_BODY_CPS}
              onComplete={onInstitutionComplete}
            />
          )}
        </p>
        <p className="inline-flex items-center gap-1 pt-0.5 font-mono text-[9.5px] text-accent">
          <CalendarDays className="h-2.5 w-2.5" />
          Class of {education.graduated}
        </p>
      </div>

      <motion.div
        initial={instant ? false : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: showScore ? 1 : 0, scale: showScore ? 1 : 0.85 }}
        transition={{
          duration: ANIMATION_TIMINGS.BOOK_REVEAL_DURATION_SEC,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="flex shrink-0 flex-col items-start justify-center rounded-lg border border-border-accent/40 bg-accent/10 px-3.5 py-2 text-center"
      >
        <span className="font-mono text-[8.5px] tracking-widest text-text-muted uppercase">
          CGPA
        </span>
        <div className='flex items-center gap-1'>
          <span className="text-xl leading-tight font-bold text-text-primary tabular-nums">
            {cgpa ? cgpa.score.toFixed(1) : education.cgpa}
          </span>
          {cgpa && (
            <span className="font-mono text-[9px] text-accent self-end">
              /{cgpa.max.toFixed(1)}
            </span>
          )}
        </div>
      </motion.div>
    </PageRevealBlock>
  );
}
