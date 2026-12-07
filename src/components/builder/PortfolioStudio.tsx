'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { BookStage } from '@/components/book/BookStage';
import { FloatingActionPills } from '@/components/book/FloatingActionPills';
import { SpiderWebBackground } from '@/components/common/SpiderWebBackground';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { useBuildSequence } from '@/hooks/useBuildSequence';
import { useCompactSidebar } from '@/hooks/useCompactSidebar';
import { useThemeSync } from '@/hooks/useThemeSync';
import { useBuilderStore } from '@/store/useBuilderStore';
import { BuildControlsDock } from './BuildControlsDock';
import { CelebrationScreen } from './CelebrationScreen';
import { EnvironmentSetupScreen } from './EnvironmentSetupScreen';
import { LandingPromptScreen } from './LandingPromptScreen';
import { PromptChatPanel } from './PromptChatPanel';
import { SidebarToggleBadge } from './SidebarToggleBadge';
import { PlaybackOverlay } from './playback/PlaybackOverlay';

export function PortfolioStudio() {
  useThemeSync();
  useBuildSequence();

  const stage = useBuilderStore((state) => state.stage);
  const {
    showDockedSidebar,
    showToggleBadge,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
  } = useCompactSidebar();

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-primary-bg text-text-primary">
      {/* Persistent Interactive Spiderweb Background Across All Stages */}
      <SpiderWebBackground />

      {/* Roaming theme pills from the landing screen onward */}
      <FloatingActionPills showActions={stage === 'finale'} />

      {/* Controls badge + Skip Build (visible from Landing until Finale) */}
      <BuildControlsDock />

      {showToggleBadge && <SidebarToggleBadge onOpen={openDrawer} />}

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
            {/* Left AI Conversation Sidebar (auto-collapses after 1st prompt on compact screens) */}
            <AnimatePresence initial={false}>
              {showDockedSidebar && (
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

            {/* On-demand AI Drawer Overlay when toggled back open on compact screens */}
            <AnimatePresence>
              {isDrawerOpen && (
                <>
                  <motion.div
                    key="drawer-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={closeDrawer}
                    className="pointer-events-auto fixed inset-0 z-54 bg-black/45 backdrop-blur-xs"
                  />
                  <motion.div
                    key="drawer-panel"
                    initial={{ opacity: 0, x: -28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -28 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-auto fixed inset-y-0 left-0 z-55 h-full"
                  >
                    <PromptChatPanel variant="drawer" onClose={closeDrawer} />
                  </motion.div>
                </>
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* 30% | 40% | 30% hover zones: slower / pause / faster, until the build ends */}
      <PlaybackOverlay />
    </div>
  );
}
