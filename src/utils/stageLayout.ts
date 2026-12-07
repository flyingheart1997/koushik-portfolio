import {
  PHONE_MAX_SHORT_SIDE,
  STAGE_MIN_HEIGHT,
  STAGE_MIN_WIDTH,
} from '@/config/stageConstants';

/**
 * Pure geometry for the small-screen stage: which virtual screen size to use
 * and how to fit it into the real viewport. No DOM access here.
 */

export interface StageLayout {
  /** Virtual screen size, in the CSS px the embedded app lays itself out in. */
  stageWidth: number;
  stageHeight: number;
  /** Uniform scale applied to the virtual screen. */
  scale: number;
  /** Whether the virtual screen is turned 90° (phone held upright). */
  rotated: boolean;
  /** Size of the real viewport region the virtual screen is fitted into. */
  availWidth: number;
  availHeight: number;
}

export interface ViewportInfo {
  width: number;
  height: number;
  /** Touch-first device (`pointer: coarse`). */
  coarse: boolean;
}

/** Aspect ratios are rounded to one decimal so browser-bar show/hide doesn't resize the stage. */
const ASPECT_PRECISION = 10;
/** Narrower-than-this aspect is clamped, so portrait tablets don't get absurdly tall stages. */
const MIN_ASPECT = 0.5;

/**
 * Returns the stage layout for a viewport, or `null` when the viewport is
 * wide enough to show the app directly.
 */
export function computeStageLayout({
  width,
  height,
  coarse,
}: ViewportInfo): StageLayout | null {
  if (width >= STAGE_MIN_WIDTH) return null;

  const isPhone = Math.min(width, height) < PHONE_MAX_SHORT_SIDE;
  const rotated = coarse && isPhone && height > width;

  const availWidth = rotated ? height : width;
  const availHeight = rotated ? width : height;

  const aspect = Math.max(
    MIN_ASPECT,
    Math.round((availWidth / availHeight) * ASPECT_PRECISION) / ASPECT_PRECISION
  );

  // Keep the virtual screen at least STAGE_MIN_WIDTH x STAGE_MIN_HEIGHT and
  // matching the viewport's aspect, so the scale is limited by one axis only.
  let stageWidth: number;
  let stageHeight: number;
  if (aspect >= STAGE_MIN_WIDTH / STAGE_MIN_HEIGHT) {
    stageHeight = STAGE_MIN_HEIGHT;
    stageWidth = Math.round(STAGE_MIN_HEIGHT * aspect);
  } else {
    stageWidth = STAGE_MIN_WIDTH;
    stageHeight = Math.round(STAGE_MIN_WIDTH / aspect);
  }

  const scale = Math.min(availWidth / stageWidth, availHeight / stageHeight);

  return {
    stageWidth,
    stageHeight,
    scale,
    rotated,
    availWidth,
    availHeight,
  };
}
