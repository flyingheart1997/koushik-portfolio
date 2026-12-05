'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { BOOK_SPREAD_STEPS } from '@/data/builderSteps';
import { cn } from '@/utils/cn';

interface ChapterStepperProps {
  /** First prompt was sent: the stepper docks to the top as a compact bar. */
  hasStarted: boolean;
  completedSpreadCount: number;
}

type StepState = 'done' | 'current' | 'pending';

const CHAPTER_TITLES = BOOK_SPREAD_STEPS.map((step) =>
  step.title.replace(/^Ch\.\s*\d+:\s*/, '')
);

const NODE_SPRING = { type: 'spring', stiffness: 260, damping: 30 } as const;

function getStepState(
  index: number,
  completedCount: number,
  idle: boolean
): StepState {
  if (index < completedCount) return 'done';
  return !idle && index === completedCount ? 'current' : 'pending';
}

function StepNode({ index, state }: { index: number; state: StepState }) {
  return (
    <motion.span
      layoutId={`chapter-node-${index}`}
      transition={NODE_SPRING}
      className={cn(
        'relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] transition-colors duration-300',
        state === 'done' &&
          'border-accent bg-accent text-primary-bg shadow-[0_0_12px_var(--accent-glow)]',
        state === 'current' && 'border-accent bg-accent/10 text-accent',
        state === 'pending' && 'border-white/12 bg-elevated/60 text-text-muted'
      )}
    >
      {state === 'done' ? (
        <Check className="h-3 w-3" strokeWidth={3} />
      ) : (
        index + 1
      )}
      {state === 'current' && (
        <span className="absolute inset-[-4px] animate-ping rounded-full border border-accent/40" />
      )}
    </motion.span>
  );
}

function StepConnector({
  filled,
  vertical,
}: {
  filled: boolean;
  vertical?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'rounded-full transition-colors duration-500',
        vertical ? 'my-1 ml-[11px] h-6 w-px' : 'mx-2 h-px flex-1',
        filled ? 'bg-accent/70' : 'bg-white/10'
      )}
    />
  );
}

/**
 * Chapter progress for the AI session. Before the first prompt it is a
 * vertical roadmap centred in the panel; once a prompt is sent the same nodes
 * glide (shared `layoutId`) into a slim horizontal bar docked at the top.
 */
export function ChapterStepper({
  hasStarted,
  completedSpreadCount,
}: ChapterStepperProps) {
  const currentIndex = Math.min(
    completedSpreadCount,
    CHAPTER_TITLES.length - 1
  );
  const allDone = completedSpreadCount >= CHAPTER_TITLES.length;

  if (!hasStarted) {
    return (
      <div
        role="list"
        aria-label="Chapter plan"
        className="flex w-full flex-col items-start px-5 text-left"
      >
        <motion.p
          layoutId="chapter-eyebrow"
          className="font-mono text-[10px] tracking-widest text-accent uppercase"
        >
          AI Portfolio Session
        </motion.p>
        <p className="mt-2 text-xs text-text-muted">
          3 chapters · 6 pages · composed live
        </p>

        <div className="mt-8 flex flex-col items-start">
          {CHAPTER_TITLES.map((title, index) => (
            <div
              key={title}
              role="listitem"
              className="flex flex-col items-start"
            >
              <div className="flex items-center gap-3">
                <StepNode
                  index={index}
                  state={getStepState(index, completedSpreadCount, true)}
                />
                <span className="text-left text-xs text-text-muted">
                  {title}
                </span>
              </div>
              {index < CHAPTER_TITLES.length - 1 && (
                <StepConnector vertical filled={false} />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-5 pt-5 pb-3">
      <div className="flex items-baseline justify-between gap-3">
        <motion.p
          layoutId="chapter-eyebrow"
          className="font-mono text-[10px] tracking-widest text-accent uppercase"
        >
          AI Portfolio Session
        </motion.p>
        <span className="font-mono text-[10px] text-text-muted">
          {completedSpreadCount}/{CHAPTER_TITLES.length}
        </span>
      </div>

      <div className="mt-1.5 h-4 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={allDone ? 'done' : currentIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="truncate text-xs text-text-muted"
          >
            {allDone
              ? 'All chapters complete'
              : `Ch. ${currentIndex + 1} · ${CHAPTER_TITLES[currentIndex]}`}
          </motion.p>
        </AnimatePresence>
      </div>

      <div
        role="list"
        aria-label="Chapter progress"
        className="mt-3 flex items-center"
      >
        {CHAPTER_TITLES.map((title, index) => (
          <div
            key={title}
            role="listitem"
            className={cn(
              'flex items-center',
              index < CHAPTER_TITLES.length - 1 && 'flex-1'
            )}
          >
            <StepNode
              index={index}
              state={getStepState(index, completedSpreadCount, false)}
            />
            {index < CHAPTER_TITLES.length - 1 && (
              <StepConnector filled={index < completedSpreadCount} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
