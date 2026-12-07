/**
 * Small-screen "stage" sizing. Below `STAGE_MIN_WIDTH` the portfolio renders
 * as the full desktop experience inside a virtual screen that is scaled to fit
 * the real device (see `ResponsiveStage`).
 */

/** Real viewports narrower than this (CSS px) get the scaled stage. */
export const STAGE_MIN_WIDTH = 1024;

/**
 * Virtual screen height (CSS px) for the scaled stage. The book's page height
 * is derived from this, so raising it gives every page more vertical room
 * before its content has to scroll or clip.
 */
export const STAGE_MIN_HEIGHT = 840;

/** Phones (shorter side under this, in CSS px) are turned on their side when held upright. */
export const PHONE_MAX_SHORT_SIDE = 600;

/**
 * Viewports at or below this width collapse the AI sidebar after the first
 * prompt. Stage iframes always count as compact.
 */
export const COMPACT_VIEWPORT_MAX_WIDTH = 1279;
