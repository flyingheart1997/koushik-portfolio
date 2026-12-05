'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useBuilderStore } from '@/store/useBuilderStore';
import { AnimatedCursor } from './AnimatedCursor';
import { ChapterStepper } from './ChapterStepper';
import { ThinkingChecklistCard } from './ThinkingChecklistCard';
import { cn } from '@/utils/cn';

export function PromptChatPanel() {
  const chatEntries = useBuilderStore((state) => state.chatEntries);
  const typingPrompt = useBuilderStore((state) => state.typingPrompt);
  const isChatSendEnabled = useBuilderStore((state) => state.isChatSendEnabled);
  const chatCursorPhase = useBuilderStore((state) => state.chatCursorPhase);
  const completedSpreadCount = useBuilderStore(
    (state) => state.completedSpreadCount
  );

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const hasStarted = chatEntries.length > 0;

  useEffect(() => {
    if (!hasStarted) return;
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [hasStarted, chatEntries, typingPrompt]);

  return (
    <aside
      aria-label="AI Portfolio Builder Conversation"
      className="hidden lg:flex h-[calc(100vh-1.5rem)] w-92.5 xl:w-101.25 m-3 shrink-0 flex-col rounded-2xl border border-white/8 bg-surface/45 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
    >
      {/* Centred roadmap before the first prompt; docks to a top bar afterwards */}
      <div
        className={cn(
          'flex flex-col',
          hasStarted ? 'shrink-0' : 'flex-1 items-center justify-center'
        )}
      >
        <ChapterStepper
          hasStarted={hasStarted}
          completedSpreadCount={completedSpreadCount}
        />
      </div>

      {/* Conversation Stream (fades at the edges instead of using divider borders) */}
      {hasStarted && (
        <div className="flex flex-1 flex-col space-y-5 overflow-y-auto px-4 py-4 mask-[linear-gradient(to_bottom,transparent,black_14px,black_calc(100%-14px),transparent)]">
          <AnimatePresence initial={false}>
            {chatEntries.map((entry) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-3.5"
              >
                {/* Soft Glass User Prompt */}
                <div className="ml-6 rounded-2xl rounded-tr-sm border border-white/6 bg-elevated/75 px-4 py-3 text-xs text-text-primary leading-relaxed backdrop-blur-md">
                  {entry.prompt}
                </div>

                {/* Pause in awaiting_steps -> Checklist during thinking -> Structured response */}
                <AnimatePresence mode="wait">
                  {entry.phase === 'thinking' && (
                    <ThinkingChecklistCard
                      key="thinking"
                      steps={entry.thinkingSteps}
                      completedCount={entry.completedThinkingCount}
                    />
                  )}

                  {entry.phase === 'responded' && (
                    <motion.div
                      key="responded"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                      className="space-y-2.5 px-1 text-xs text-text-primary leading-relaxed"
                    >
                      <p className="font-medium text-text-primary">
                        {entry.aiResponseLead}
                      </p>
                      <ul className="space-y-1.5 pl-1 text-text-muted">
                        {entry.aiResponseBullets.map((bullet) => {
                          const [boldPart, ...rest] = bullet.split(': ');
                          return (
                            <li key={bullet} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                              <span>
                                {rest.length > 0 ? (
                                  <>
                                    <strong className="font-semibold text-text-primary">
                                      {boldPart}:
                                    </strong>{' '}
                                    {rest.join(': ')}
                                  </>
                                ) : (
                                  bullet
                                )}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>
      )}

      {/* Glass Bottom Composer with Animated Cursor Click */}
      <div className="p-3.5">
        <div className="rounded-xl border border-white/8 bg-elevated/65 p-3 backdrop-blur-md">
          <div className="flex items-end gap-2.5">
            <div className="min-h-10 flex-1 font-mono text-xs text-text-primary leading-relaxed">
              {typingPrompt ? (
                <>
                  <span>{typingPrompt}</span>
                  <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-accent" />
                </>
              ) : (
                <span className="text-text-muted/80">
                  Composing section live...
                </span>
              )}
            </div>

            <div className="relative shrink-0">
              <motion.div
                animate={
                  chatCursorPhase === 'clicking'
                    ? { scale: 0.88 }
                    : isChatSendEnabled
                      ? { scale: 1.05 }
                      : { scale: 1 }
                }
                transition={{ duration: 0.16 }}
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-200 ${
                  isChatSendEnabled
                    ? 'bg-accent text-primary-bg shadow-[0_0_16px_var(--accent-glow)]'
                    : typingPrompt
                      ? 'bg-accent/35 text-text-primary'
                      : 'bg-surface text-text-muted'
                }`}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </motion.div>

              <AnimatedCursor phase={chatCursorPhase} />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
