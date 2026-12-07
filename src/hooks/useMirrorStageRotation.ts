'use client';

import { useEffect } from 'react';
import type { RefObject } from 'react';

/** Attribute on the stage document's root while the stage is turned on its side. */
export const STAGE_ROTATED_ATTRIBUTE = 'data-stage-rotated';

/**
 * Tells the app inside the stage iframe whether the stage is rotated 90°.
 * The browser applies `touch-action` in real screen directions, not the
 * rotated page's, so the book needs to know to swap its pan axis (see
 * `.touch-page-turn` in globals.css).
 */
export function useMirrorStageRotation(
  frameRef: RefObject<HTMLIFrameElement | null>,
  isLoaded: boolean,
  rotated: boolean
) {
  useEffect(() => {
    const innerRoot = frameRef.current?.contentDocument?.documentElement;
    if (!isLoaded || !innerRoot) return;

    if (rotated) innerRoot.setAttribute(STAGE_ROTATED_ATTRIBUTE, '');
    else innerRoot.removeAttribute(STAGE_ROTATED_ATTRIBUTE);
  }, [frameRef, isLoaded, rotated]);
}
