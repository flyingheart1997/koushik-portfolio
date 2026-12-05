'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

export interface IndicatorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Tracks the layout rect of the active item inside a wrapping tab row so a single
 * absolutely-positioned pill can glide between items.
 *
 * Uses `offset*` layout metrics instead of Framer `layoutId` projection, so it is
 * isolated per component instance and stays correct inside the 3D-rotated flip
 * leaf (shared `layoutId`s across the base page and the leaf made the pill jump).
 */
export function useSlidingIndicator(activeKey: string) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef(new Map<string, HTMLElement>());
  const [rect, setRect] = useState<IndicatorRect | null>(null);

  const registerItem = useCallback(
    (key: string) => (el: HTMLElement | null) => {
      if (el) itemRefs.current.set(key, el);
      else itemRefs.current.delete(key);
    },
    []
  );

  const measure = useCallback(() => {
    const el = itemRefs.current.get(activeKey);
    if (!el) {
      setRect(null);
      return;
    }
    const next: IndicatorRect = {
      left: el.offsetLeft,
      top: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
    };
    setRect((prev) =>
      prev &&
      prev.left === next.left &&
      prev.top === next.top &&
      prev.width === next.width &&
      prev.height === next.height
        ? prev
        : next
    );
  }, [activeKey]);

  useLayoutEffect(() => {
    measure();
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [measure]);

  return { containerRef, registerItem, rect };
}
