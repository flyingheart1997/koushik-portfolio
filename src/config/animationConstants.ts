/**
 * Central animation speed, typing cadence, and transition timing constants.
 * Adjust any value here to tune pacing globally across the entire experience.
 */
export const ANIMATION_TIMINGS = {
  // Typing speeds (characters per second)
  LANDING_PROMPT_CPS: 30,
  CHAT_PROMPT_CPS: 36,
  BOOK_HEADING_CPS: 32,
  BOOK_BODY_CPS: 58,
  BOOK_SUMMARY_BODY_CPS: 78,
  BOOK_BADGE_CPS: 52,
  DIAGRAM_NODE_TEXT_CPS: 50,

  // Landing screen & animated cursor
  LANDING_START_DELAY_MS: 500,
  LANDING_ENABLE_SEND_DELAY_MS: 420,
  LANDING_CURSOR_GLIDE_MS: 1000,
  LANDING_CURSOR_CLICK_MS: 420,

  // Environment setup
  SETUP_STEP_MS: 1300,
  SETUP_COMPLETE_HOLD_MS: 900,

  // Split-screen AI chat composer & cursor click
  WORKSPACE_OPEN_HOLD_MS: 1100,
  /** Compact screens: how long after the first prompt the AI sidebar folds away. */
  SIDEBAR_AUTO_COLLAPSE_MS: 950,
  CHAT_ENABLE_SEND_DELAY_MS: 320,
  CHAT_CURSOR_GLIDE_MS: 850,
  CHAT_CURSOR_CLICK_MS: 380,
  CHAT_POST_PROMPT_PAUSE_MS: 800,
  THINKING_TO_RESPONSE_PAUSE_MS: 650,

  // Book transitions & holds
  BOOK_COVER_OPEN_MS: 1100,
  BOOK_FLIP_SETTLE_MS: 900,
  BOOK_BETWEEN_PAGES_PAUSE_MS: 850,
  BOOK_DIAGRAM_LINES_DRAW_MS: 2400,
  BOOK_SPREAD_READ_HOLD_MS: 2800,
  FINALE_TRANSITION_HOLD_MS: 1200,

  // Build-complete celebration (full-screen) and the book's entrance after it
  CELEBRATION_HOLD_MS: 5400,
  FINALE_BOOK_ENTER_SEC: 0.9,

  // Tech stack live tour: pause on each fully-written layer before the next
  STACK_TOUR_LAYER_HOLD_MS: 900,

  // Fallback safety timeouts when awaiting sequential DOM typing signals
  PAGE_STAGE_MAX_WAIT_MS: 18000,

  // Live-build "design building" pace (seconds)
  BOOK_REVEAL_DURATION_SEC: 0.45,
  BOOK_REVEAL_STAGGER_SEC: 0.09,
  BOOK_REVEAL_MAX_DELAY_SEC: 0.8,
  DIAGRAM_NODE_ENTER_SEC: 0.45,
  DIAGRAM_EDGE_DRAW_SEC: 1.1,
  DIAGRAM_EDGE_STAGGER_SEC: 0.3,

  // Typing-follow scroll: pause auto-follow after the reader scrolls manually
  FOLLOW_SCROLL_USER_PAUSE_MS: 2200,

  // Framer Motion transition durations (seconds)
  BOOK_OPEN_DURATION_SEC: 0.95,
  PAGE_FLIP_TRANSITION_SEC: 0.7,
  CURSOR_GLIDE_SEC: 0.85,
} as const;
