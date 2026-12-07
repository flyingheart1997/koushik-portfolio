'use client';

import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * Copies the `data-theme` the user picks inside the stage iframe onto the
 * outer document, so the letterbox around the stage matches the theme.
 */
export function useMirrorStageTheme(
  frameRef: RefObject<HTMLIFrameElement | null>,
  isLoaded: boolean
) {
  useEffect(() => {
    const innerRoot = frameRef.current?.contentDocument?.documentElement;
    if (!isLoaded || !innerRoot) return;

    const outerRoot = document.documentElement;
    const sync = () => {
      const theme = innerRoot.getAttribute('data-theme');
      if (theme) outerRoot.setAttribute('data-theme', theme);
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(innerRoot, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, [frameRef, isLoaded]);
}
