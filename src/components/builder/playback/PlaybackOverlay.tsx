'use client';

import { useEffect, useRef, useState } from 'react';
import { useBuilderStore } from '@/store/useBuilderStore';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { cn } from '@/utils/cn';

type Zone = 'left' | 'center' | 'right';

/** Left / right thirds-ish: 30% | 40% | 30% of the viewport width. */
const LEFT_EDGE = 0.3;
const RIGHT_EDGE = 0.7;

/** Bubble diameter scales with the viewport (laptop ≈ 100px, large ≈ 160px). */
const BUBBLE_SIZE_CLASS =
  'h-[clamp(88px,11vmin,160px)] w-[clamp(88px,11vmin,160px)]';
const TOUCH_BUBBLE_MS = 700;

/**
 * Soft theme-tinted aura: a faint white core melting into the accent colour,
 * with no hard edge. The icon sits on top of it, crisp and bright.
 */
const FEATHER_GRADIENT =
  'radial-gradient(circle closest-side, rgba(255,255,255,0.06) 0%, color-mix(in srgb, var(--accent) 12%, transparent) 38%, color-mix(in srgb, var(--accent) 4%, transparent) 70%, transparent 100%)';

interface BubbleIconProps {
  className?: string;
}

/** Shared rounded-glyph wrapper so every bubble icon has the same weight. */
function Glyph({
  className,
  mirrored,
  children,
}: BubbleIconProps & { mirrored?: boolean; children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinejoin="round"
      strokeLinecap="round"
      style={mirrored ? { transform: 'scaleX(-1)' } : undefined}
    >
      {children}
    </svg>
  );
}

const SKIP_PATHS = (
  <>
    <path d="M3.6 6.8 10.6 12l-7 5.2Z" />
    <path d="M12.6 6.8 19.6 12l-7 5.2Z" />
  </>
);

const ForwardGlyph = ({ className }: BubbleIconProps) => (
  <Glyph className={className}>{SKIP_PATHS}</Glyph>
);
const BackGlyph = ({ className }: BubbleIconProps) => (
  <Glyph className={className} mirrored>
    {SKIP_PATHS}
  </Glyph>
);
const PauseGlyph = ({ className }: BubbleIconProps) => (
  <Glyph className={className}>
    <rect x="5.6" y="4.8" width="4.2" height="14.4" rx="1.4" />
    <rect x="14.2" y="4.8" width="4.2" height="14.4" rx="1.4" />
  </Glyph>
);
const PlayGlyph = ({ className }: BubbleIconProps) => (
  <Glyph className={className}>
    <path d="M7.4 5.4 18.6 12 7.4 18.6Z" />
  </Glyph>
);

function zoneAt(clientX: number): Zone {
  const ratio = clientX / window.innerWidth;
  if (ratio < LEFT_EDGE) return 'left';
  if (ratio > RIGHT_EDGE) return 'right';
  return 'center';
}

/**
 * Video-style playback control for the scripted build. The screen is split
 * 30% | 40% | 30%: hovering shows a soft glass bubble under the pointer with
 * the action for that zone, and clicking applies it — left slows down, right
 * speeds up, centre toggles pause. Active until the build finishes.
 *
 * It deliberately avoids framer-motion and CSS animations: the playback
 * clock freezes while paused, and the controls must keep responding.
 */
export function PlaybackOverlay() {
  const stage = useBuilderStore((state) => state.stage);
  const controlsEnabled = usePlaybackStore((state) => state.controlsEnabled);
  const paused = usePlaybackStore((state) => state.paused);
  const speed = usePlaybackStore((state) => state.speed);

  const [zone, setZone] = useState<Zone | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const touchTimerRef = useRef<number | null>(null);

  const active = controlsEnabled && stage !== 'finale';

  // Pills win over the overlay: while the pointer is over a *visible* pill the
  // overlay steps aside (pointer-events: none) so the pill can be hovered,
  // clicked and dragged; it takes over again once the pointer leaves.
  useEffect(() => {
    if (!active) return;
    let pressedOnPill = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || pressedOnPill) return;
      const stack = document.elementsFromPoint(e.clientX, e.clientY);
      const overDock = !!stack[0]?.closest('[data-controls-dock]');
      const firstOther = stack.find((el) => !el.closest('[data-playback-ui]'));
      const overPill =
        !overDock && !!firstOther?.closest('[data-roaming-pill]');

      const overlay = overlayRef.current;
      if (overlay) overlay.style.pointerEvents = overPill ? 'none' : '';
      if (overPill) setZone(null);
    };
    const onDown = () => {
      pressedOnPill = overlayRef.current?.style.pointerEvents === 'none';
    };
    const onUp = () => {
      pressedOnPill = false;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('pointercancel', onUp, true);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('pointercancel', onUp, true);
    };
  }, [active]);

  // Mirror the paused state onto <html> so CSS loops freeze as well.
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    root.dataset.playback = paused ? 'paused' : 'playing';
    return () => {
      delete root.dataset.playback;
    };
  }, [active, paused]);

  // Leaving the build (finished or skipped) restores normal playback.
  useEffect(() => {
    if (stage === 'finale') usePlaybackStore.getState().reset();
  }, [stage]);

  useEffect(() => {
    return () => {
      if (touchTimerRef.current) window.clearTimeout(touchTimerRef.current);
    };
  }, []);

  if (!active) return null;

  const moveBubble = (clientX: number, clientY: number) => {
    const el = bubbleRef.current;
    if (!el) return;
    // Centred exactly on the pointer.
    const x = clientX - el.offsetWidth / 2;
    const y = clientY - el.offsetHeight / 2;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const handlePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const nextZone = zoneAt(e.clientX);
    setZone((prev) => (prev === nextZone ? prev : nextZone));
    moveBubble(e.clientX, e.clientY);

    if (e.pointerType === 'touch') {
      if (touchTimerRef.current) window.clearTimeout(touchTimerRef.current);
      touchTimerRef.current = window.setTimeout(
        () => setZone(null),
        TOUCH_BUBBLE_MS
      );
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Touch has no hover, so a tap on a visible pill is forwarded to it.
    const stack = document.elementsFromPoint(e.clientX, e.clientY);
    const firstOther = stack.find((el) => !el.closest('[data-playback-ui]'));
    const pill = firstOther?.closest('[data-roaming-pill]');
    if (pill) {
      pill.querySelector<HTMLElement>('button, a')?.click();
      return;
    }

    const clicked = zoneAt(e.clientX);
    const playback = usePlaybackStore.getState();
    if (clicked === 'left') playback.slowDown();
    else if (clicked === 'right') playback.speedUp();
    else playback.togglePaused();

    // Press feedback via WAAPI (unaffected by the paused clock): the disc
    // swells slightly and a soft ring spreads out and fades away.
    const [disc, ripple] = Array.from(bubbleRef.current?.children ?? []);
    disc?.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.16)' },
        { transform: 'scale(1)' },
      ],
      { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    ripple?.animate(
      [
        { transform: 'scale(0.7)', opacity: 1 },
        { transform: 'scale(1.9)', opacity: 0 },
      ],
      { duration: 700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  };

  const BubbleIcon: React.ComponentType<BubbleIconProps> | null =
    zone === 'left'
      ? BackGlyph
      : zone === 'right'
        ? ForwardGlyph
        : zone === 'center'
          ? paused
            ? PlayGlyph
            : PauseGlyph
          : null;

  const showStatus = paused || speed !== 1;
  const StatusIcon = paused ? PauseGlyph : speed > 1 ? ForwardGlyph : BackGlyph;

  return (
    <>
      <div
        ref={overlayRef}
        data-playback-ui
        role="group"
        aria-label="Build playback: left side slows down, right side speeds up, centre pauses or resumes"
        onPointerEnter={handlePointer}
        onPointerMove={handlePointer}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'touch') setZone(null);
        }}
        onClick={handleClick}
        className="fixed inset-0 z-40 cursor-pointer"
      >
        <div
          ref={bubbleRef}
          aria-hidden
          className={cn(
            'pointer-events-none absolute top-0 left-0 transition-opacity duration-200',
            BUBBLE_SIZE_CLASS,
            BubbleIcon ? 'opacity-100' : 'opacity-0'
          )}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{ background: FEATHER_GRADIENT }}
          />
          <div
            className="absolute inset-0 rounded-full opacity-0"
            style={{ background: FEATHER_GRADIENT }}
          />
          <div
            className="relative flex h-full w-full items-center justify-center text-white opacity-90"
            style={{
              filter:
                'drop-shadow(0 0 6px color-mix(in srgb, var(--accent) 35%, transparent))',
            }}
          >
            {BubbleIcon && <BubbleIcon className="h-[38%] w-[38%]" />}
          </div>
        </div>
      </div>

      {showStatus && (
        <div
          data-playback-ui
          role="status"
          className="pointer-events-none fixed top-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/12 bg-surface/75 px-3.5 py-1.5 font-mono text-[11px] text-text-primary backdrop-blur-xl"
        >
          <StatusIcon className="h-3 w-3 fill-current text-accent" />
          <span>{paused ? 'Paused' : `${speed}×`}</span>
        </div>
      )}
    </>
  );
}
