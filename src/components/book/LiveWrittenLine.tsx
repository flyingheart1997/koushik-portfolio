'use client';

import { useEffect, useRef, useState } from 'react';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { TYPING_CARET_ATTR } from '@/hooks/useFollowTypingScroll';
import { cn } from '@/utils/cn';
import { playbackNow, subscribeToPlaybackClock } from '@/utils/playbackClock';

interface LiveWrittenLineProps {
  text: string;
  visible: boolean;
  instant?: boolean;
  charsPerSec?: number;
  /**
   * Holds the final text's footprint with an invisible copy while typing, so
   * multi-line blocks don't grow (and shift their neighbours) mid-animation.
   */
  reserveSpace?: boolean;
  className?: string;
  onComplete?: () => void;
}

/**
 * Progressively types text during live build (`instant = false`) and glides
 * smoothly into view with subtle motion when browsing finished pages (`instant = true`).
 */
export function LiveWrittenLine({
  text,
  visible,
  instant = false,
  charsPerSec = ANIMATION_TIMINGS.BOOK_BODY_CPS,
  reserveSpace = false,
  className,
  onComplete,
}: LiveWrittenLineProps) {
  const [renderedCount, setRenderedCount] = useState(0);
  const onCompleteRef = useRef(onComplete);
  const firedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!visible) {
      firedRef.current = false;
      return;
    }

    if (instant || text.length === 0) {
      if (!firedRef.current) {
        firedRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }

    firedRef.current = false;
    const startTime = playbackNow();

    // Advances on the playback clock so typing follows pause / speed.
    const unsubscribe = subscribeToPlaybackClock((now) => {
      const elapsedSec = (now - startTime) / 1000;
      const next = Math.min(text.length, Math.floor(elapsedSec * charsPerSec));
      setRenderedCount(next);

      if (next >= text.length) {
        unsubscribe();
        if (!firedRef.current) {
          firedRef.current = true;
          onCompleteRef.current?.();
        }
      }
    });

    return unsubscribe;
  }, [text, visible, instant, charsPerSec]);

  if (!visible) return null;

  if (instant) {
    return <span className={cn(className)}>{text}</span>;
  }

  const typed = (
    <>
      {text.slice(0, renderedCount)}
      {renderedCount < text.length && (
        <span
          {...{ [TYPING_CARET_ATTR]: '' }}
          className="ml-0.5 inline-block h-3 w-1 align-middle animate-pulse bg-accent"
        />
      )}
    </>
  );

  if (reserveSpace) {
    return (
      <span className={cn('relative block', className)}>
        <span aria-hidden className="invisible">
          {text}
        </span>
        <span className="absolute inset-0">{typed}</span>
      </span>
    );
  }

  return <span className={cn(className)}>{typed}</span>;
}
