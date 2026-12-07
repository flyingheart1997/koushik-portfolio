/**
 * Sizing, 3D and gesture constants for the open-book stage.
 */

/** Book footprint: fills the viewport minus page chrome, capped on large screens. */
export const BOOK_SIZE_CLASS =
  'w-[min(calc(100vw-96px),1120px)] h-[min(730px,calc(100vh-115px))] portrait:h-[min(980px,calc(100vh-160px))]';

/**
 * While the AI sidebar is docked (`lg+`, building stage) the book gets less
 * width; narrower tablets and the finale use (almost) the full viewport.
 */
export const BOOK_SIZE_CLASS_WITH_SIDEBAR = `${BOOK_SIZE_CLASS} lg:w-[min(calc(100vw-450px),1080px)] lg:h-[min(710px,calc(100vh-110px))] lg:portrait:h-[min(980px,calc(100vh-160px))]`;

export const BOOK_PERSPECTIVE_PX = 2600;

/** The turning leaf floats this far (px) above the pages it covers. */
export const LEAF_Z_PX = 1;

/** Easing shared by every leaf turn. */
export const LEAF_EASE = [0.22, 1, 0.36, 1] as const;

/** Shortest leaf animation (s), so a near-finished drag still reads as a turn. */
export const LEAF_MIN_DURATION_SEC = 0.24;

/** Leaf angle (deg) lying on the right-hand side / turned over onto the left. */
export const LEAF_ANGLE_RIGHT = 0;
export const LEAF_ANGLE_LEFT = -180;

/**
 * How far (% of the book's width) a closed book slides so its one visible
 * page sits centred: left for the front cover, right for the back cover.
 */
export const CLOSED_SHIFT_PERCENT = 25;

/** Pointer gesture tuning. */
export const DRAG = {
  /** A pointer must stay this close to its start (CSS px) and this fast to count as a tap. */
  TAP_MAX_DISTANCE_PX: 12,
  TAP_MAX_MS: 280,
  FLICK_MAX_MS: 300,
  /** Progress above which a quick flick turns the page. */
  FLICK_MIN_PROGRESS: 0.1,
  /** Fraction of the half-spread a drag must cover to turn the page on release. */
  TURN_THRESHOLD: 0.25,
  /** The leaf lifts a touch the moment the pointer grabs it. */
  MIN_PROGRESS: 0.02,
  MIN_HALF_WIDTH_PX: 140,
  HALF_WIDTH_FRACTION: 0.45,
} as const;
