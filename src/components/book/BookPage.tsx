'use client';

import { useRef, type ReactNode } from 'react';
import { useFollowTypingScroll } from '@/hooks/useFollowTypingScroll';
import { cn } from '@/utils/cn';

interface BookPageProps {
  side: 'left' | 'right' | 'single';
  pageNumber: number;
  chapterLabel: string;
  children: ReactNode;
  className?: string;
}

export function BookPage({
  side,
  pageNumber,
  chapterLabel,
  children,
  className,
}: BookPageProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  useFollowTypingScroll(bodyRef);

  return (
    <div
      className={cn(
        'relative flex h-full w-full flex-col justify-between overflow-hidden bg-book-paper p-4 sm:p-6 select-none',
        side === 'left' &&
        'rounded-l-2xl border-y border-l border-border-subtle shadow-[inset_-14px_0_26px_rgba(0,0,0,0.3)]',
        side === 'right' &&
        'rounded-r-2xl border-y border-r border-border-subtle shadow-[inset_14px_0_26px_rgba(0,0,0,0.3)]',
        side === 'single' &&
        'rounded-2xl border border-border-subtle shadow-[0_18px_45px_rgba(0,0,0,0.5)]',
        className
      )}
    >
      {/* Subtle Inner Page Margin Frame */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-3 rounded-lg border border-white/3"
      />

      {/* Running Header */}
      <div className="relative z-10 flex shrink-0 items-center justify-between border-b border-border-subtle pb-2.5 text-[10px] font-mono tracking-wider text-text-muted uppercase">
        <span>{chapterLabel}</span>
        <span>Koushik Mondal</span>
      </div>

      {/* Page Body. `touch-page-turn` keeps horizontal finger drags for turning pages:
          a scroll container's touch-action overrides the book's ancestors. */}
      <div
        ref={bodyRef}
        className="relative z-10 my-2.5 flex-1 touch-page-turn overflow-y-auto pr-1"
      >
        {children}
      </div>

      {/* Page Footer (Page Number Only) */}
      <div className="relative z-10 flex shrink-0 items-center justify-center border-t border-border-subtle pt-2.5 text-[10px] font-mono">
        <span className="font-semibold text-accent">
          {String(pageNumber).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
