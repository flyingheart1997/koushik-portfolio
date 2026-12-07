'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { resumeData } from '@/data/resumeData';

interface BookCoverProps {
  canOpen: boolean;
  onOpenBook?: () => void;
}

export function BookCover({ canOpen, onOpenBook }: BookCoverProps) {
  const { profile } = resumeData;

  return (
    <div className="relative h-full w-full select-none overflow-hidden rounded-r-2xl rounded-l-md border border-border-accent bg-linear-to-br from-elevated via-book-paper to-primary-bg p-7 sm:p-9 flex flex-col justify-between">
      {/* Book Spine Left Seam */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 bottom-0 left-0 w-4 bg-linear-to-r from-black/55 via-white/5 to-transparent"
      />

      {/* Decorative Architectural Grid Overlay */}
      <svg
        aria-hidden
        viewBox="0 0 240 240"
        className="pointer-events-none absolute -right-10 -bottom-10 h-64 w-64 opacity-20 text-accent"
        fill="none"
      >
        <circle
          cx="120"
          cy="120"
          r="92"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <circle cx="120" cy="120" r="56" stroke="currentColor" strokeWidth="1" />
        <path
          d="M28 120H212M120 28V212M54 54L186 186"
          stroke="currentColor"
          strokeWidth="0.8"
        />
      </svg>

      {/* Top Edition Header */}
      <div className="relative z-10 flex items-center justify-between pl-2">
        <span className="font-mono text-[10px] tracking-[0.22em] text-accent uppercase">
          Engineering Monograph
        </span>
        <span className="font-mono text-[10px] text-text-muted">
          ED. 2026
        </span>
      </div>

      {/* Center Top Circular Author Portrait + Centered Typography */}
      <div className="relative z-10 flex flex-col items-center text-center pl-2 space-y-4 -mt-8">
        <div className="flex flex-col items-center gap-2">
          <div className="rounded-full border border-dashed border-accent/40 p-2">
            <div className="relative h-32 w-32 sm:h-40 sm:w-40 overflow-hidden rounded-full border border-border-accent bg-elevated/90 p-1.5 shadow-[0_18px_42px_rgba(0,0,0,0.65),0_0_28px_var(--accent-glow)]">
              <div className="relative h-full w-full overflow-hidden rounded-full">
                <Image
                  src="/avatar.jpg"
                  alt={profile.name}
                  fill
                  sizes="(min-width: 640px) 160px, 128px"
                  priority
                  className="rounded-full object-cover object-top"
                />
              </div>
            </div>
          </div>
          <span className="font-mono text-[9px] tracking-[0.2em] text-text-muted/75 uppercase">
            Author Plate · 00
          </span>
        </div>

        <div className="h-px w-14 bg-accent/70" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight bg-linear-to-r from-accent via-text-primary to-accent-secondary bg-clip-text text-transparent">
            {profile.name}
          </h1>
          <p className="mt-2 text-xs sm:text-sm font-medium text-accent">
            {profile.title}
          </p>
        </div>
        <p className="max-w-xs text-xs sm:text-[13px] text-text-muted leading-relaxed">
          4+ Years of Architecting Scalable React, Next.js App Router, Enterprise
          Design Systems &amp; Space Cloud Platforms.
        </p>
      </div>

      {/* Bottom Cover Footer */}
      <div className="relative z-10 flex items-center justify-between border-t border-border-subtle pt-4 pl-2">
        <span className="font-mono text-[11px] text-text-muted">
          {profile.location.split('(')[0].trim()}
        </span>
        {canOpen ? (
          <motion.button
            type="button"
            whileHover={{ x: 2 }}
            onClick={onOpenBook}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-accent cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Open Book →</span>
          </motion.button>
        ) : (
          <span className="font-mono text-[10px] text-text-muted">
            Cover Bound
          </span>
        )}
      </div>
    </div>
  );
}
