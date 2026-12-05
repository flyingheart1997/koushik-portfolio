'use client';

import { motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useBuilderStore } from '@/store/useBuilderStore';
import { AnimatedCursor } from './AnimatedCursor';

export function LandingPromptScreen() {
  const landingTypedText = useBuilderStore((state) => state.landingTypedText);
  const isSendEnabled = useBuilderStore((state) => state.isSendEnabled);
  const cursorPhase = useBuilderStore((state) => state.cursorPhase);

  return (
    <motion.div
      key="landing-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none relative z-10 flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-10"
    >
      {/* Subtle Ambient Radial Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 h-135 w-185 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[150px]"
        style={{ background: 'var(--accent-glow)' }}
      />

      <div className="pointer-events-auto relative z-10 flex w-full max-w-3xl flex-col items-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="mb-8 text-3xl sm:text-5xl font-bold tracking-tight text-text-primary leading-tight"
        >
          Every great portfolio
          <span className="mt-1 block bg-linear-to-r from-accent to-accent-secondary bg-clip-text text-transparent">
            starts with a meaningful sentence.
          </span>
        </motion.h1>

        {/* Clean Auto-Typing Prompt Box + Cursor Target Button */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="w-full rounded-2xl border border-border-accent/60 bg-surface/90 p-5 text-left backdrop-blur-md shadow-[0_16px_48px_rgba(0,0,0,0.45)]"
        >
          <div className="flex items-end gap-4">
            <div className="min-h-15 flex-1 font-mono text-sm sm:text-base text-text-primary leading-relaxed">
              <span>{landingTypedText}</span>
              <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse rounded-xs bg-accent" />
            </div>

            {/* Enabled Send Button + Animated Cursor Target */}
            <div className="relative shrink-0">
              <motion.div
                animate={
                  cursorPhase === 'clicking'
                    ? { scale: 0.9 }
                    : isSendEnabled
                      ? { scale: 1.04 }
                      : { scale: 1 }
                }
                transition={{ duration: 0.16 }}
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 ${
                  isSendEnabled
                    ? 'bg-accent text-primary-bg shadow-[0_0_20px_var(--accent-glow)]'
                    : 'bg-elevated text-text-muted opacity-50'
                }`}
              >
                <ArrowUp className="h-4.5 w-4.5" />
              </motion.div>

              <AnimatedCursor phase={cursorPhase} />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3 text-[11px] font-mono text-text-muted">
            <span>
              {cursorPhase === 'clicking'
                ? 'Launching environment setup...'
                : isSendEnabled
                  ? 'Prompt ready — submitting...'
                  : 'Composing portfolio prompt...'}
            </span>
            <span className="text-accent">AI Book Engine</span>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.28 }}
          className="mt-5 max-w-xl text-xs sm:text-sm text-text-muted/85 leading-relaxed"
        >
          Your work tells a unique story, your skills define your journey, and
          your portfolio is where it all comes together beautifully.
        </motion.p>
      </div>
    </motion.div>
  );
}
