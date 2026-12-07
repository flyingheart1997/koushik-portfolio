'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Download, ExternalLink } from 'lucide-react';
import { HoverSweep, SWEEP_HOST_CLASS } from '@/components/common/HoverSweep';
import { SocialIcon } from '@/components/common/SocialIcon';
import { cn } from '@/utils/cn';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { CHANNEL_NAMES } from '@/data/bookDiagramsData';
import { RESUME_DOWNLOAD_NAME } from '@/data/resumeData';
import type { SocialLink } from '@/types/portfolio';
import { LiveWrittenLine } from './LiveWrittenLine';
import { ContactCardSkeleton } from './skeleton/BookSkeletons';

interface DirectChannelsSectionProps {
  contactChannels: SocialLink[];
  resumeLink?: SocialLink;
  visibleCount: number;
  showResumeCard: boolean;
  instant: boolean;
  onChannelComplete: (index: number) => void;
  onResumeComplete: () => void;
}

/**
 * Renders the 2x2 interactive direct contact cards and centered PDF resume CTA.
 */
export function DirectChannelsSection({
  contactChannels,
  resumeLink,
  visibleCount,
  showResumeCard,
  instant,
  onChannelComplete,
  onResumeComplete,
}: DirectChannelsSectionProps) {
  return (
    <div className="border-t border-border-subtle pt-3.5 space-y-2.5">
      <p className="font-mono text-[10px] tracking-widest text-accent uppercase">
        Direct Channels &amp; Resume
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {contactChannels.slice(0, visibleCount).map((social, idx) => {
          const isExternal =
            social.type === 'linkedin' || social.type === 'github';
          return (
            <motion.a
              key={social.type}
              href={social.href}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              initial={instant ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.25 }}
              className={cn(
                SWEEP_HOST_CLASS,
                'flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-elevated/60 px-3 py-2 text-xs transition-colors hover:border-border-accent'
              )}
            >
              <HoverSweep />
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                  <SocialIcon type={social.type} className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[9px] text-text-muted uppercase">
                    {CHANNEL_NAMES[social.type] ?? social.type}
                  </p>
                  <p className="truncate text-[11px] font-medium text-text-primary">
                    <LiveWrittenLine
                      text={social.label}
                      visible
                      instant={instant}
                      charsPerSec={ANIMATION_TIMINGS.BOOK_BADGE_CPS}
                      onComplete={() => onChannelComplete(idx)}
                    />
                  </p>
                </div>
              </div>
              {isExternal && (
                <ExternalLink className="h-3 w-3 shrink-0 text-text-muted" />
              )}
            </motion.a>
          );
        })}
        {contactChannels.slice(visibleCount).map((social) => (
          <ContactCardSkeleton key={social.type} />
        ))}
      </div>

      {resumeLink && !showResumeCard && (
        <div className="flex justify-center pt-0.5">
          <ContactCardSkeleton className="w-full sm:w-[calc(50%-0.25rem)]" />
        </div>
      )}

      {resumeLink && showResumeCard && (
        <div className="flex justify-center pt-0.5">
          <motion.a
            href={resumeLink.href}
            download={RESUME_DOWNLOAD_NAME}
            initial={instant ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2, scale: 1.01 }}
            transition={{ duration: 0.28 }}
            className={cn(
              SWEEP_HOST_CLASS,
              'flex w-full sm:w-[calc(50%-0.25rem)] items-center justify-between gap-2 rounded-xl border border-border-accent bg-accent/12 px-3 py-2 text-xs'
            )}
          >
            <HoverSweep className="bg-accent/25" />
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-primary-bg">
                <Download className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[9px] text-accent uppercase">
                  Resume
                </p>
                <p className="truncate text-[11px] font-semibold text-text-primary">
                  <LiveWrittenLine
                    text="Download Resume"
                    visible
                    instant={instant}
                    charsPerSec={ANIMATION_TIMINGS.BOOK_BADGE_CPS}
                    onComplete={onResumeComplete}
                  />
                </p>
              </div>
            </div>
            <span className="font-mono text-[10px] flex font-semibold text-accent shrink-0">
              PDF <ArrowRight className="h-3 w-3 -rotate-45" />
            </span>
          </motion.a>
        </div>
      )}
    </div>
  );
}
