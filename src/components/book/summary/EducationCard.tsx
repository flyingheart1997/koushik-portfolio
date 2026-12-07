'use client';

import { CalendarDays, GraduationCap } from 'lucide-react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { uiClasses } from '@/styles/uiClasses';
import type { EducationItem } from '@/types/portfolio';
import { cn } from '@/utils/cn';
import { parseCgpa } from '@/utils/educationHelpers';
import { LiveWrittenLine } from '../LiveWrittenLine';
import { PageRevealBlock } from '../PageRevealBlock';
import { CgpaRing } from './CgpaRing';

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
 * Education tile: degree, institution and graduation year on the left, with
 * the CGPA drawn as a progress ring on the right.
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
      className={cn(
        uiClasses.bookCard,
        'relative flex items-center gap-3 overflow-hidden p-2.5 pl-4 sm:p-3 sm:pl-4'
      )}
    >
      {/* Accent spine down the card's leading edge */}
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1 bg-linear-to-b from-accent to-accent-secondary"
      />

      <span
        className={cn(
          uiClasses.iconBadge,
          'h-10 w-10 bg-linear-to-br from-accent/25 to-accent-secondary/10 shadow-[0_0_14px_var(--accent-glow)]'
        )}
      >
        <GraduationCap className="h-4.5 w-4.5" />
      </span>

      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-xs leading-snug font-semibold text-text-primary">
          <LiveWrittenLine
            text={education.degree}
            visible
            instant={instant}
            reserveSpace
            charsPerSec={ANIMATION_TIMINGS.BOOK_BODY_CPS}
            onComplete={onDegreeComplete}
          />
        </p>
        <p className="text-[11px] leading-snug text-text-muted">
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
        <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[9.5px] text-accent">
          <CalendarDays className="h-2.5 w-2.5" />
          Class of {education.graduated}
        </p>
      </div>

      <CgpaRing
        cgpa={cgpa}
        rawText={education.cgpa}
        visible={showScore}
        instant={instant}
      />
    </PageRevealBlock>
  );
}
