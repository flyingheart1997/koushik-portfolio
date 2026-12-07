'use client';

import { create } from 'zustand';

export type BuilderStage =
  | 'landing'
  | 'setup'
  | 'building'
  | 'celebration'
  | 'finale';
export type CursorPhase = 'hidden' | 'moving' | 'clicking';

export interface AiChatEntry {
  id: string;
  spreadNumber: 1 | 2 | 3;
  prompt: string;
  thinkingSteps: string[];
  completedThinkingCount: number;
  aiResponseLead: string;
  aiResponseBullets: string[];
  phase: 'awaiting_steps' | 'thinking' | 'responded';
}

export interface BuilderState {
  stage: BuilderStage;
  runKey: number;

  // Landing stage
  landingTypedText: string;
  isSendEnabled: boolean;
  cursorPhase: CursorPhase;

  // Orbital setup stage
  setupProgress: number;
  setupActiveStepIndex: number;
  setupCompletedSteps: number[];
  setupFileCount: number;

  // Split-screen AI chat composer & entries
  typingPrompt: string;
  isChatSendEnabled: boolean;
  chatCursorPhase: CursorPhase;
  chatEntries: AiChatEntry[];

  // Book stage
  builtSpreadCount: number; // 0 = closed cover, 1..3 = spreads unlocked on book
  completedSpreadCount: number; // 0..3 = spreads fully built & verified
  activeSpread: number; // Desktop spread index: 0 (cover) .. 3
  activeMobilePage: number; // Single-page index (mobile): 0 (cover) .. 6
  /**
   * Per-spread sequential build phase:
   * 0 = unstarted
   * 1 = Left Page actively typing sequentially
   * 2 = Right Page heading + diagram/pillar boxes building sequentially
   * 3 = Right Page connection lines / final channels drawing
   */
  spreadPhase: Record<1 | 2 | 3, number>;
  completedPageSignals: Record<string, boolean>;
  activeFilterTag: string | null;

  // Actions
  setStage: (stage: BuilderStage) => void;
  setLandingTypedText: (text: string) => void;
  setIsSendEnabled: (enabled: boolean) => void;
  setCursorPhase: (phase: CursorPhase) => void;

  setSetupState: (payload: {
    progress: number;
    activeStepIndex: number;
    completedSteps: number[];
    fileCount: number;
  }) => void;

  setTypingPrompt: (text: string) => void;
  setIsChatSendEnabled: (enabled: boolean) => void;
  setChatCursorPhase: (phase: CursorPhase) => void;
  pushChatEntry: (entry: AiChatEntry) => void;
  setChatEntryPhase: (id: string, phase: AiChatEntry['phase']) => void;
  advanceThinkingStep: (id: string, count: number) => void;

  setBuiltSpreadCount: (count: number) => void;
  setCompletedSpreadCount: (count: number) => void;
  setActiveSpread: (spread: number) => void;
  setActiveMobilePage: (page: number) => void;
  setSpreadPhase: (spread: 1 | 2 | 3, phase: number) => void;
  emitPageSignal: (signalKey: string) => void;
  setActiveFilterTag: (tag: string | null) => void;

  jumpToFinaleForReducedMotion: () => void;
  skipToFinale: () => void;
  replayBuild: () => void;
}

const INITIAL_SPREAD_PHASE: Record<1 | 2 | 3, number> = {
  1: 0,
  2: 0,
  3: 0,
};

export const useBuilderStore = create<BuilderState>()((set) => ({
  stage: 'landing',
  runKey: 0,

  landingTypedText: '',
  isSendEnabled: false,
  cursorPhase: 'hidden',

  setupProgress: 0,
  setupActiveStepIndex: 0,
  setupCompletedSteps: [],
  setupFileCount: 0,

  typingPrompt: '',
  isChatSendEnabled: false,
  chatCursorPhase: 'hidden',
  chatEntries: [],

  builtSpreadCount: 0,
  completedSpreadCount: 0,
  activeSpread: 0,
  activeMobilePage: 0,
  spreadPhase: { ...INITIAL_SPREAD_PHASE },
  completedPageSignals: {},
  activeFilterTag: null,

  setStage: (stage) => set({ stage }),
  setLandingTypedText: (landingTypedText) => set({ landingTypedText }),
  setIsSendEnabled: (isSendEnabled) => set({ isSendEnabled }),
  setCursorPhase: (cursorPhase) => set({ cursorPhase }),

  setSetupState: ({ progress, activeStepIndex, completedSteps, fileCount }) =>
    set({
      setupProgress: progress,
      setupActiveStepIndex: activeStepIndex,
      setupCompletedSteps: completedSteps,
      setupFileCount: fileCount,
    }),

  setTypingPrompt: (typingPrompt) => set({ typingPrompt }),
  setIsChatSendEnabled: (isChatSendEnabled) => set({ isChatSendEnabled }),
  setChatCursorPhase: (chatCursorPhase) => set({ chatCursorPhase }),
  pushChatEntry: (entry) =>
    set((state) => ({ chatEntries: [...state.chatEntries, entry] })),
  setChatEntryPhase: (id, phase) =>
    set((state) => ({
      chatEntries: state.chatEntries.map((item) =>
        item.id === id ? { ...item, phase } : item
      ),
    })),
  advanceThinkingStep: (id, count) =>
    set((state) => ({
      chatEntries: state.chatEntries.map((item) =>
        item.id === id ? { ...item, completedThinkingCount: count } : item
      ),
    })),

  setBuiltSpreadCount: (builtSpreadCount) => set({ builtSpreadCount }),
  setCompletedSpreadCount: (completedSpreadCount) =>
    set({ completedSpreadCount }),
  setActiveSpread: (activeSpread) => set({ activeSpread }),
  setActiveMobilePage: (activeMobilePage) => set({ activeMobilePage }),
  setSpreadPhase: (spread, phase) =>
    set((state) => ({
      spreadPhase: { ...state.spreadPhase, [spread]: phase },
    })),
  emitPageSignal: (signalKey) =>
    set((state) =>
      state.completedPageSignals[signalKey]
        ? state
        : {
            completedPageSignals: {
              ...state.completedPageSignals,
              [signalKey]: true,
            },
          }
    ),
  setActiveFilterTag: (activeFilterTag) => set({ activeFilterTag }),

  jumpToFinaleForReducedMotion: () =>
    set((state) => ({
      runKey: state.runKey + 1,
      stage: 'finale',
      builtSpreadCount: 3,
      completedSpreadCount: 3,
      activeSpread: 0,
      activeMobilePage: 0,
      spreadPhase: { 1: 3, 2: 3, 3: 3 },
    })),

  skipToFinale: () =>
    set((state) => ({
      runKey: state.runKey + 1,
      stage: 'finale',
      cursorPhase: 'hidden',
      chatCursorPhase: 'hidden',
      isSendEnabled: false,
      isChatSendEnabled: false,
      typingPrompt: '',
      builtSpreadCount: 3,
      completedSpreadCount: 3,
      activeSpread: 0,
      activeMobilePage: 0,
      spreadPhase: { 1: 3, 2: 3, 3: 3 },
    })),

  replayBuild: () =>
    set((state) => ({
      runKey: state.runKey + 1,
      stage: 'landing',
      landingTypedText: '',
      isSendEnabled: false,
      cursorPhase: 'hidden',
      setupProgress: 0,
      setupActiveStepIndex: 0,
      setupCompletedSteps: [],
      setupFileCount: 0,
      typingPrompt: '',
      isChatSendEnabled: false,
      chatCursorPhase: 'hidden',
      chatEntries: [],
      builtSpreadCount: 0,
      completedSpreadCount: 0,
      activeSpread: 0,
      activeMobilePage: 0,
      spreadPhase: { ...INITIAL_SPREAD_PHASE },
      completedPageSignals: {},
      activeFilterTag: null,
    })),
}));
