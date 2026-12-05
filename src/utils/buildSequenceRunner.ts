import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import {
  BOOK_SPREAD_STEPS,
  LANDING_PROMPT,
  SETUP_STEPS,
  type BookSpreadBuildStep,
} from '@/data/builderSteps';
import { useBuilderStore } from '@/store/useBuilderStore';
import {
  animateTyping,
  cancellableDelay,
  waitForPageSignal,
} from '@/utils/sequenceTiming';

async function runLandingPhase(signal: AbortSignal): Promise<boolean> {
  const store = useBuilderStore.getState();
  if (store.stage !== 'landing') return !signal.aborted;

  store.setLandingTypedText('');
  store.setIsSendEnabled(false);
  store.setCursorPhase('hidden');

  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.LANDING_START_DELAY_MS, signal))
  ) {
    return false;
  }

  const typed = await animateTyping(
    LANDING_PROMPT,
    ANIMATION_TIMINGS.LANDING_PROMPT_CPS,
    (partial) => useBuilderStore.getState().setLandingTypedText(partial),
    signal
  );
  if (!typed) return false;

  if (
    !(await cancellableDelay(
      ANIMATION_TIMINGS.LANDING_ENABLE_SEND_DELAY_MS,
      signal
    ))
  ) {
    return false;
  }
  useBuilderStore.getState().setIsSendEnabled(true);

  if (!(await cancellableDelay(260, signal))) return false;
  useBuilderStore.getState().setCursorPhase('moving');

  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.LANDING_CURSOR_GLIDE_MS, signal))
  ) {
    return false;
  }
  useBuilderStore.getState().setCursorPhase('clicking');

  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.LANDING_CURSOR_CLICK_MS, signal))
  ) {
    return false;
  }
  useBuilderStore.getState().setCursorPhase('hidden');
  useBuilderStore.getState().setStage('setup');
  return true;
}

async function runSetupPhase(signal: AbortSignal): Promise<boolean> {
  const store = useBuilderStore.getState();
  if (store.stage !== 'setup') return !signal.aborted;

  const completed: number[] = [];
  for (let i = 0; i < SETUP_STEPS.length; i += 1) {
    const step = SETUP_STEPS[i];
    useBuilderStore.getState().setSetupState({
      progress: step.targetProgress,
      activeStepIndex: i,
      completedSteps: [...completed],
      fileCount: step.targetFiles,
    });

    if (
      !(await cancellableDelay(ANIMATION_TIMINGS.SETUP_STEP_MS, signal))
    ) {
      return false;
    }
    completed.push(i);
  }

  const last = SETUP_STEPS[SETUP_STEPS.length - 1];
  useBuilderStore.getState().setSetupState({
    progress: 100,
    activeStepIndex: SETUP_STEPS.length - 1,
    completedSteps: completed,
    fileCount: last.targetFiles,
  });

  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.SETUP_COMPLETE_HOLD_MS, signal))
  ) {
    return false;
  }
  useBuilderStore.getState().setStage('building');
  return true;
}

async function runBookSpreadStep(
  step: BookSpreadBuildStep,
  signal: AbortSignal
): Promise<boolean> {
  const store = useBuilderStore.getState();
  store.setTypingPrompt('');
  store.setIsChatSendEnabled(false);
  store.setChatCursorPhase('hidden');

  // 1. Type prompt calmly in left composer
  const typed = await animateTyping(
    step.prompt,
    ANIMATION_TIMINGS.CHAT_PROMPT_CPS,
    (partial) => useBuilderStore.getState().setTypingPrompt(partial),
    signal
  );
  if (!typed) return false;

  // 2. Enable Send button + animate cursor glide & click inside chat panel
  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.CHAT_ENABLE_SEND_DELAY_MS, signal))
  ) {
    return false;
  }
  useBuilderStore.getState().setIsChatSendEnabled(true);

  if (!(await cancellableDelay(240, signal))) return false;
  useBuilderStore.getState().setChatCursorPhase('moving');

  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.CHAT_CURSOR_GLIDE_MS, signal))
  ) {
    return false;
  }
  useBuilderStore.getState().setChatCursorPhase('clicking');

  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.CHAT_CURSOR_CLICK_MS, signal))
  ) {
    return false;
  }
  useBuilderStore.getState().setChatCursorPhase('hidden');
  useBuilderStore.getState().setIsChatSendEnabled(false);
  useBuilderStore.getState().setTypingPrompt('');

  // 3. Push User Prompt Bubble and pause calmly BEFORE showing AI checklist
  const entryId = `spread-${step.spreadNumber}`;
  useBuilderStore.getState().pushChatEntry({
    id: entryId,
    spreadNumber: step.spreadNumber,
    prompt: step.prompt,
    thinkingSteps: step.thinkingSteps,
    completedThinkingCount: 0,
    aiResponseLead: step.aiResponseLead,
    aiResponseBullets: step.aiResponseBullets,
    phase: 'awaiting_steps',
  });

  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.CHAT_POST_PROMPT_PAUSE_MS, signal))
  ) {
    return false;
  }

  // 4. Show AI Checklist — each step awaits real DOM completion on Right Book!
  useBuilderStore.getState().setChatEntryPhase(entryId, 'thinking');

  // Step 0: Open Cover (Spread 1) or Turn Page (Spreads 2..3)
  const current = useBuilderStore.getState();
  current.setBuiltSpreadCount(step.spreadNumber);
  current.setActiveSpread(step.spreadNumber);
  current.setActiveMobilePage((step.spreadNumber - 1) * 2 + 1);

  const flipWaitMs =
    step.spreadNumber === 1
      ? ANIMATION_TIMINGS.BOOK_COVER_OPEN_MS
      : ANIMATION_TIMINGS.BOOK_FLIP_SETTLE_MS;
  if (!(await cancellableDelay(flipWaitMs, signal))) return false;
  useBuilderStore.getState().advanceThinkingStep(entryId, 1);

  // Step 1: Left Page types every single line/badge/node strictly sequentially
  useBuilderStore.getState().setSpreadPhase(step.spreadNumber, 1);
  if (
    !(await waitForPageSignal(
      `spread-${step.spreadNumber}-left`,
      ANIMATION_TIMINGS.PAGE_STAGE_MAX_WAIT_MS,
      signal
    ))
  ) {
    return false;
  }
  useBuilderStore.getState().advanceThinkingStep(entryId, 2);

  if (
    !(await cancellableDelay(
      ANIMATION_TIMINGS.BOOK_BETWEEN_PAGES_PAUSE_MS,
      signal
    ))
  ) {
    return false;
  }
  useBuilderStore.getState().setActiveMobilePage((step.spreadNumber - 1) * 2 + 2);

  // Step 2: Right Page builds heading + diagram boxes/pillars strictly sequentially
  useBuilderStore.getState().setSpreadPhase(step.spreadNumber, 2);
  if (
    !(await waitForPageSignal(
      `spread-${step.spreadNumber}-right-boxes`,
      ANIMATION_TIMINGS.PAGE_STAGE_MAX_WAIT_MS,
      signal
    ))
  ) {
    return false;
  }
  useBuilderStore.getState().advanceThinkingStep(entryId, 3);

  // Step 3: Right Page draws connecting bezier lines / final contact channels
  useBuilderStore.getState().setSpreadPhase(step.spreadNumber, 3);
  if (
    !(await waitForPageSignal(
      `spread-${step.spreadNumber}-right-done`,
      ANIMATION_TIMINGS.BOOK_DIAGRAM_LINES_DRAW_MS + 1500,
      signal
    ))
  ) {
    return false;
  }
  useBuilderStore.getState().advanceThinkingStep(entryId, 4);

  // 5. Resolve checklist into structured AI response ONLY AFTER both pages finish
  if (
    !(await cancellableDelay(
      ANIMATION_TIMINGS.THINKING_TO_RESPONSE_PAUSE_MS,
      signal
    ))
  ) {
    return false;
  }
  useBuilderStore.getState().setChatEntryPhase(entryId, 'responded');
  useBuilderStore.getState().setCompletedSpreadCount(step.spreadNumber);

  // Calm breathing pause before next chapter prompt begins
  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.BOOK_SPREAD_READ_HOLD_MS, signal))
  ) {
    return false;
  }
  return true;
}

export async function runBuildSequence(signal: AbortSignal): Promise<void> {
  if (!(await runLandingPhase(signal))) return;
  if (!(await runSetupPhase(signal))) return;

  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.WORKSPACE_OPEN_HOLD_MS, signal))
  ) {
    return;
  }

  for (const step of BOOK_SPREAD_STEPS) {
    if (!(await runBookSpreadStep(step, signal))) return;
  }

  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.FINALE_TRANSITION_HOLD_MS, signal))
  ) {
    return;
  }
  // Celebrate the finished build full-screen, then reveal the book.
  const celebrationStore = useBuilderStore.getState();
  celebrationStore.setActiveSpread(0);
  celebrationStore.setActiveMobilePage(0);
  celebrationStore.setStage('celebration');

  if (
    !(await cancellableDelay(ANIMATION_TIMINGS.CELEBRATION_HOLD_MS, signal))
  ) {
    return;
  }
  useBuilderStore.getState().setStage('finale');
}
