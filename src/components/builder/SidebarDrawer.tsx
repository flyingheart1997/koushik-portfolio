'use client';

import { AnimatePresence, motion } from 'framer-motion';
import type { CursorPhase } from '@/store/useBuilderStore';
import { PromptChatPanel } from './PromptChatPanel';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  /** Animated cursor gesture on the close button, when it is being clicked automatically. */
  closeCursorPhase: CursorPhase;
}

/**
 * The AI session as a drawer over the book, for compact screens. It must be
 * rendered at the top level of the studio, not inside the book workspace:
 * that workspace is its own stacking context, which would leave the drawer
 * (and its close button) underneath the playback overlay.
 */
export function SidebarDrawer({
  isOpen,
  onClose,
  closeCursorPhase,
}: SidebarDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-54 bg-black/45 backdrop-blur-xs"
          />
          <motion.div
            key="drawer-panel"
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 left-0 z-55 h-full"
          >
            <PromptChatPanel
              variant="drawer"
              onClose={onClose}
              closeCursorPhase={closeCursorPhase}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
