'use client';

import { useEffect, type RefObject } from 'react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { getFollowScrollTop, getOffsetTopWithin } from '@/utils/scrollHelpers';

/** Attribute set on the live typing caret; the hook scrolls this into view. */
export const TYPING_CARET_ATTR = 'data-typing-caret';

/**
 * Keeps the live typing caret visible inside a scrollable container while
 * content is being written. Reacts to DOM mutations (one check per frame) and
 * backs off briefly after the reader scrolls manually.
 */
export function useFollowTypingScroll(
  containerRef: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    let lastUserScrollAt = -Infinity;

    const markUserScroll = () => {
      lastUserScrollAt = performance.now();
    };

    const follow = () => {
      rafId = 0;
      if (
        performance.now() - lastUserScrollAt <
        ANIMATION_TIMINGS.FOLLOW_SCROLL_USER_PAUSE_MS
      ) {
        return;
      }

      const caret = container.querySelector<HTMLElement>(
        `[${TYPING_CARET_ATTR}]`
      );
      if (!caret) return;

      const nextTop = getFollowScrollTop({
        targetTop: getOffsetTopWithin(caret, container),
        targetHeight: caret.offsetHeight,
        scrollTop: container.scrollTop,
        viewportHeight: container.clientHeight,
      });
      if (nextTop !== null) {
        container.scrollTo({ top: nextTop, behavior: 'smooth' });
      }
    };

    const observer = new MutationObserver(() => {
      if (!rafId) rafId = requestAnimationFrame(follow);
    });
    observer.observe(container, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    container.addEventListener('wheel', markUserScroll, { passive: true });
    container.addEventListener('touchmove', markUserScroll, { passive: true });

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      container.removeEventListener('wheel', markUserScroll);
      container.removeEventListener('touchmove', markUserScroll);
    };
  }, [containerRef]);
}
