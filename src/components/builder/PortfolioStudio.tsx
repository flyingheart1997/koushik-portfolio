'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { BookStage } from '@/components/book/BookStage';
import { FloatingActionPills } from '@/components/book/FloatingActionPills';
import { SpiderWebBackground } from '@/components/common/SpiderWebBackground';
import { useBuildSequence } from '@/hooks/useBuildSequence';
import { useThemeSync } from '@/hooks/useThemeSync';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { useBuilderStore } from '@/store/useBuilderStore';
import { CelebrationScreen } from './CelebrationScreen';
import { EnvironmentSetupScreen } from './EnvironmentSetupScreen';
import { LandingPromptScreen } from './LandingPromptScreen';
import { PlaybackOverlay } from './playback/PlaybackOverlay';
import { PromptChatPanel } from './PromptChatPanel';
import { BuildControlsDock } from './BuildControlsDock';

export function PortfolioStudio() {
  useThemeSync();
  useBuildSequence();

  const stage = useBuilderStore((state) => state.stage);
  const typingPrompt = useBuilderStore((state) => state.typingPrompt);
  const chatEntries = useBuilderStore((state) => state.chatEntries);
  const latestEntry = chatEntries[chatEntries.length - 1];
  const mobileStatusText = typingPrompt
    ? typingPrompt
    : latestEntry?.phase === 'thinking'
      ? latestEntry.thinkingSteps[
      Math.min(
        latestEntry.completedThinkingCount,
        latestEntry.thinkingSteps.length - 1
      )
      ]
      : (latestEntry?.aiResponseLead ?? 'Preparing monograph studio...');

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-primary-bg text-text-primary">
      {/* Persistent Interactive Spiderweb Background Across All Stages */}
      <SpiderWebBackground />

      {/* Roaming theme pills from the landing screen onward; every screen and
          the workspace sit above them (they only show through empty space) */}
      <FloatingActionPills showActions={stage === 'finale'} />

      {/* Controls badge + Skip Build (visible from Landing until Finale) */}
      <BuildControlsDock />

      <AnimatePresence mode="wait">
        {stage === 'landing' && <LandingPromptScreen key="landing" />}
        {stage === 'setup' && <EnvironmentSetupScreen key="setup" />}
        {stage === 'celebration' && <CelebrationScreen key="celebration" />}

        {(stage === 'building' || stage === 'finale') && (
          <motion.div
            key="book-workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none relative z-10 flex h-screen w-full overflow-hidden"
          >
            {/* Left AI Conversation Sidebar (exits smoothly on finale) */}
            <AnimatePresence initial={false}>
              {stage === 'building' && (
                <motion.div
                  key="chat-sidebar"
                  initial={{ opacity: 0, x: -32 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, width: 0, x: -32 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-auto h-full overflow-hidden"
                >
                  <PromptChatPanel />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Right Interactive Book Workspace */}
            <motion.main
              layout
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none relative z-10 flex flex-1 items-center justify-center overflow-hidden p-2 sm:p-4"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-1/2 h-135 w-190 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[150px]"
                style={{ background: 'var(--accent-glow)' }}
              />

              {/* After the celebration the book settles in from slightly below */}
              <motion.div
                initial={
                  stage === 'finale'
                    ? { opacity: 0, scale: 0.88, y: 40 }
                    : false
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  duration: ANIMATION_TIMINGS.FINALE_BOOK_ENTER_SEC,
                  delay: 0.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative z-10 flex h-full w-full items-center justify-center"
              >
                <BookStage />
              </motion.div>
            </motion.main>

            {/* Subtle Glass AI Status Strip on Mobile During Build */}
            {stage === 'building' && (
              <div className="pointer-events-auto fixed right-3 bottom-3 left-3 z-30 lg:hidden rounded-xl border border-white/8 bg-surface/75 px-3.5 py-2 backdrop-blur-xl">
                <p className="truncate font-mono text-[11px] text-text-primary">
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                  {mobileStatusText}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 30% | 40% | 30% hover zones: slower / pause / faster, until the build ends */}
      <PlaybackOverlay />
    </div>
  );
}
