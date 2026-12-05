'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Circle } from 'lucide-react';
import { uiClasses } from '@/styles/uiClasses';
import { cn } from '@/utils/cn';

interface ThinkingChecklistCardProps {
  steps: string[];
  completedCount: number;
  /** Nothing is running yet: no step is highlighted as active. */
  idle?: boolean;
}

/**
 * Matches clean dark checklist card:
 * - Completed: thin circle-check + muted text
 * - Active: 2x2 pulsing dot grid + bright crisp text
 * - Pending: hollow thin circle + muted text
 */
export function ThinkingChecklistCard({
  steps,
  completedCount,
  idle = false,
}: ThinkingChecklistCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25 }}
      className={`${uiClasses.checklistCard} space-y-2.5`}
    >
      {steps.map((stepText, idx) => {
        const isCompleted = idx < completedCount;
        const isCurrent = !idle && idx === completedCount;

        return (
          <div
            key={stepText}
            className={cn(
              'flex items-center gap-2.5 text-xs transition-colors duration-200',
              isCurrent
                ? 'text-text-primary font-medium'
                : isCompleted
                  ? 'text-text-muted/65'
                  : 'text-text-muted/80'
            )}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-text-muted/70" />
            ) : isCurrent ? (
              <span
                aria-hidden
                className="grid h-3.5 w-3.5 shrink-0 grid-cols-2 place-items-center gap-[2px] p-[2px]"
              >
                <span className="h-1 w-1 rounded-full bg-accent animate-pulse" />
                <span className="h-1 w-1 rounded-full bg-accent/60 animate-pulse [animation-delay:150ms]" />
                <span className="h-1 w-1 rounded-full bg-accent/60 animate-pulse [animation-delay:300ms]" />
                <span className="h-1 w-1 rounded-full bg-accent animate-pulse [animation-delay:450ms]" />
              </span>
            ) : (
              <Circle className="h-3.5 w-3.5 shrink-0 text-text-muted/45" />
            )}
            <span className="leading-snug">{stepText}</span>
          </div>
        );
      })}
    </motion.div>
  );
}
