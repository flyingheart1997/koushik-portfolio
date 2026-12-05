'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ROAMING_PHYSICS_CONFIG,
  ROAMING_PILL_SEEDS,
} from '@/config/floatingPillsConfig';
import { useReducedMotion } from 'framer-motion';

interface BoxRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface PillState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  seedPhase: number;
}

const {
  viewportMarginPx,
  bookBufferPx,
  pillGapPx,
  minSpeedPxSec,
  maxSpeedPxSec,
  dragThresholdPx,
} = ROAMING_PHYSICS_CONFIG;

function measureBookExclusionRect(): BoxRect | null {
  const faces = document.querySelectorAll<HTMLElement>('[data-book-face="true"]');
  if (faces.length === 0) return null;

  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;

  faces.forEach((face) => {
    const r = face.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    left = Math.min(left, r.left);
    top = Math.min(top, r.top);
    right = Math.max(right, r.right);
    bottom = Math.max(bottom, r.bottom);
  });

  if (!Number.isFinite(left)) return null;

  return {
    left: left - bookBufferPx,
    top: top - bookBufferPx,
    right: right + bookBufferPx,
    bottom: bottom + bookBufferPx,
  };
}

function clampToViewport(
  pill: PillState,
  vw: number,
  vh: number
): { x: number; y: number } {
  const maxX = Math.max(viewportMarginPx, vw - viewportMarginPx - pill.w);
  const maxY = Math.max(viewportMarginPx, vh - viewportMarginPx - pill.h);
  return {
    x: Math.max(viewportMarginPx, Math.min(maxX, pill.x)),
    y: Math.max(viewportMarginPx, Math.min(maxY, pill.y)),
  };
}

function resolveBookCollision(
  pill: PillState,
  book: BoxRect | null,
  vw: number,
  vh: number
) {
  if (!book) return;

  const pRight = pill.x + pill.w;
  const pBottom = pill.y + pill.h;

  if (
    pRight <= book.left ||
    pill.x >= book.right ||
    pBottom <= book.top ||
    pill.y >= book.bottom
  ) {
    return;
  }

  const pushLeft = pRight - book.left;
  const pushRight = book.right - pill.x;
  const pushUp = pBottom - book.top;
  const pushDown = book.bottom - pill.y;

  const candidates = [
    {
      axis: 'x' as const,
      penetration: pushLeft,
      nextX: book.left - pill.w,
      nextY: pill.y,
      bounceVx: -Math.abs(pill.vx || minSpeedPxSec),
      bounceVy: pill.vy,
      fits: book.left - pill.w >= viewportMarginPx,
    },
    {
      axis: 'x' as const,
      penetration: pushRight,
      nextX: book.right,
      nextY: pill.y,
      bounceVx: Math.abs(pill.vx || minSpeedPxSec),
      bounceVy: pill.vy,
      fits: book.right + pill.w <= vw - viewportMarginPx,
    },
    {
      axis: 'y' as const,
      penetration: pushUp,
      nextX: pill.x,
      nextY: book.top - pill.h,
      bounceVx: pill.vx,
      bounceVy: -Math.abs(pill.vy || minSpeedPxSec),
      fits: book.top - pill.h >= viewportMarginPx,
    },
    {
      axis: 'y' as const,
      penetration: pushDown,
      nextX: pill.x,
      nextY: book.bottom,
      bounceVx: pill.vx,
      bounceVy: Math.abs(pill.vy || minSpeedPxSec),
      fits: book.bottom + pill.h <= vh - viewportMarginPx,
    },
  ].filter((c) => c.fits);

  if (candidates.length === 0) return;

  candidates.sort((a, b) => a.penetration - b.penetration);
  const best = candidates[0];
  pill.x = best.nextX;
  pill.y = best.nextY;
  pill.vx = best.bounceVx;
  pill.vy = best.bounceVy;
}

/**
 * Manages continuous viewport-wide free-roaming motion across all open space
 * outside the book bounds, pausing cleanly on hover/focus/drag and preventing overlap.
 *
 * While `frozen` the pills stay exactly where they are (the roaming loop is
 * stopped and nobody is pushed out of the book's box), yet they can still be
 * dragged anywhere. Roaming resumes when `frozen` turns false.
 */
export function useFreeRoamingPills(
  count: number,
  layoutTrigger: string,
  frozen = false
) {
  const prefersReduced = useReducedMotion();

  const elRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pillsRef = useRef<PillState[]>([]);
  const hoveredSetRef = useRef<Set<number>>(new Set());
  const draggingIdxRef = useRef<number | null>(null);
  const dragOriginRef = useRef<{
    index: number;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
    moved: boolean;
  } | null>(null);
  const bookRectRef = useRef<BoxRect | null>(null);
  const frozenRef = useRef(frozen);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);

  // Layout effect so the ref is current before the re-seed effect below runs
  // in the same commit (otherwise opening the book would still push pills out).
  useLayoutEffect(() => {
    frozenRef.current = frozen;
  }, [frozen]);

  const applyTransform = useCallback((index: number) => {
    const el = elRefs.current[index];
    const pill = pillsRef.current[index];
    if (!el || !pill) return;
    el.style.transform = `translate3d(${pill.x.toFixed(1)}px, ${pill.y.toFixed(1)}px, 0)`;
    el.style.opacity = '1';
  }, []);

  const seedInitialPositions = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    bookRectRef.current = measureBookExclusionRect();

    const nextStates: PillState[] = Array.from({ length: count }).map((_, i) => {
      const seed =
        ROAMING_PILL_SEEDS[i % ROAMING_PILL_SEEDS.length];
      const el = elRefs.current[i];
      const w = el?.offsetWidth || 96;
      const h = el?.offsetHeight || 38;
      const existing = pillsRef.current[i];

      const state: PillState = existing
        ? { ...existing, w, h }
        : {
            x: seed.xFraction * (vw - w),
            y: seed.yFraction * (vh - h),
            vx: seed.vx,
            vy: seed.vy,
            w,
            h,
            seedPhase: seed.seedPhase,
          };

      const clamped = clampToViewport(state, vw, vh);
      state.x = clamped.x;
      state.y = clamped.y;
      if (!frozenRef.current) {
        resolveBookCollision(state, bookRectRef.current, vw, vh);
      }
      return state;
    });

    pillsRef.current = nextStates;
    nextStates.forEach((_, idx) => applyTransform(idx));
  }, [applyTransform, count]);

  useLayoutEffect(() => {
    seedInitialPositions();
  }, [seedInitialPositions, layoutTrigger]);

  // Refresh cached book exclusion box smoothly on resize & spread transitions
  useEffect(() => {
    const syncBookRect = () => {
      bookRectRef.current = measureBookExclusionRect();
    };
    const settleTimer = setTimeout(syncBookRect, 220);
    const settleTimerLate = setTimeout(syncBookRect, 760);

    const onResize = () => {
      bookRectRef.current = measureBookExclusionRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      pillsRef.current.forEach((pill, i) => {
        const el = elRefs.current[i];
        if (el) {
          pill.w = el.offsetWidth || pill.w;
          pill.h = el.offsetHeight || pill.h;
        }
        const clamped = clampToViewport(pill, vw, vh);
        pill.x = clamped.x;
        pill.y = clamped.y;
        if (!frozenRef.current) {
          resolveBookCollision(pill, bookRectRef.current, vw, vh);
        }
        applyTransform(i);
      });
    };

    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(settleTimer);
      clearTimeout(settleTimerLate);
      window.removeEventListener('resize', onResize);
    };
  }, [applyTransform, layoutTrigger]);

  // Main 60fps requestAnimationFrame roaming physics loop
  useEffect(() => {
    if (prefersReduced || frozen) return;

    let rafId = 0;
    let lastTime = performance.now();
    let lastBookRefresh = lastTime;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (now - lastBookRefresh > 250) {
        bookRectRef.current = measureBookExclusionRect();
        lastBookRefresh = now;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pills = pillsRef.current;

      for (let i = 0; i < pills.length; i++) {
        const pill = pills[i];
        if (hoveredSetRef.current.has(i) || draggingIdxRef.current === i) {
          continue;
        }

        // Gentle organic directional drift within bounded speed
        const timeSec = now / 1000;
        const steer = Math.sin(timeSec * 0.6 + pill.seedPhase) * 9 * dt;
        pill.vx += -pill.vy * steer * 0.04;
        pill.vy += pill.vx * steer * 0.04;

        const speed = Math.hypot(pill.vx, pill.vy) || minSpeedPxSec;
        const clampedSpeed = Math.max(
          minSpeedPxSec,
          Math.min(maxSpeedPxSec, speed)
        );
        pill.vx = (pill.vx / speed) * clampedSpeed;
        pill.vy = (pill.vy / speed) * clampedSpeed;

        pill.x += pill.vx * dt;
        pill.y += pill.vy * dt;

        // Viewport boundary bounce
        if (pill.x < viewportMarginPx) {
          pill.x = viewportMarginPx;
          pill.vx = Math.abs(pill.vx);
        } else if (pill.x + pill.w > vw - viewportMarginPx) {
          pill.x = Math.max(viewportMarginPx, vw - viewportMarginPx - pill.w);
          pill.vx = -Math.abs(pill.vx);
        }

        if (pill.y < viewportMarginPx) {
          pill.y = viewportMarginPx;
          pill.vy = Math.abs(pill.vy);
        } else if (pill.y + pill.h > vh - viewportMarginPx) {
          pill.y = Math.max(viewportMarginPx, vh - viewportMarginPx - pill.h);
          pill.vy = -Math.abs(pill.vy);
        }

        // Keep outside book perimeter box
        resolveBookCollision(pill, bookRectRef.current, vw, vh);
      }

      // Pairwise soft separation so pills never overlap each other
      for (let i = 0; i < pills.length; i++) {
        for (let j = i + 1; j < pills.length; j++) {
          const a = pills[i];
          const b = pills[j];
          const ax2 = a.x + a.w + pillGapPx;
          const ay2 = a.y + a.h + pillGapPx;
          const bx2 = b.x + b.w + pillGapPx;
          const by2 = b.y + b.h + pillGapPx;

          if (ax2 <= b.x || a.x >= bx2 || ay2 <= b.y || a.y >= by2) {
            continue;
          }

          const ox = Math.min(ax2 - b.x, bx2 - a.x);
          const oy = Math.min(ay2 - b.y, by2 - a.y);

          const aLocked =
            hoveredSetRef.current.has(i) || draggingIdxRef.current === i;
          const bLocked =
            hoveredSetRef.current.has(j) || draggingIdxRef.current === j;

          if (ox < oy) {
            const dir = a.x < b.x ? -1 : 1;
            if (!aLocked && !bLocked) {
              a.x += dir * (ox * 0.5);
              b.x -= dir * (ox * 0.5);
              a.vx = dir * Math.abs(a.vx || minSpeedPxSec);
              b.vx = -dir * Math.abs(b.vx || minSpeedPxSec);
            } else if (!aLocked) {
              a.x += dir * ox;
              a.vx = dir * Math.abs(a.vx || minSpeedPxSec);
            } else if (!bLocked) {
              b.x -= dir * ox;
              b.vx = -dir * Math.abs(b.vx || minSpeedPxSec);
            }
          } else {
            const dir = a.y < b.y ? -1 : 1;
            if (!aLocked && !bLocked) {
              a.y += dir * (oy * 0.5);
              b.y -= dir * (oy * 0.5);
              a.vy = dir * Math.abs(a.vy || minSpeedPxSec);
              b.vy = -dir * Math.abs(b.vy || minSpeedPxSec);
            } else if (!aLocked) {
              a.y += dir * oy;
              a.vy = dir * Math.abs(a.vy || minSpeedPxSec);
            } else if (!bLocked) {
              b.y -= dir * oy;
              b.vy = -dir * Math.abs(b.vy || minSpeedPxSec);
            }
          }
        }
      }

      for (let i = 0; i < pills.length; i++) {
        if (draggingIdxRef.current === i) continue;
        const clamped = clampToViewport(pills[i], vw, vh);
        pills[i].x = clamped.x;
        pills[i].y = clamped.y;
        applyTransform(i);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [applyTransform, prefersReduced, frozen]);

  const registerEl = useCallback((index: number, el: HTMLDivElement | null) => {
    elRefs.current[index] = el;
  }, []);

  const getHandlers = useCallback(
    (index: number) => ({
      onMouseEnter: () => {
        hoveredSetRef.current.add(index);
        setHoveredIdx(index);
      },
      onMouseLeave: () => {
        hoveredSetRef.current.delete(index);
        setHoveredIdx((prev) => (prev === index ? null : prev));
      },
      onFocus: () => {
        hoveredSetRef.current.add(index);
        setHoveredIdx(index);
      },
      onBlur: () => {
        hoveredSetRef.current.delete(index);
        setHoveredIdx((prev) => (prev === index ? null : prev));
      },
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (e.button !== 0) return;
        const pill = pillsRef.current[index];
        if (!pill) return;

        e.currentTarget.setPointerCapture(e.pointerId);
        draggingIdxRef.current = index;
        setDraggingIdx(index);
        dragOriginRef.current = {
          index,
          startX: e.clientX,
          startY: e.clientY,
          baseX: pill.x,
          baseY: pill.y,
          moved: false,
        };
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        const origin = dragOriginRef.current;
        if (!origin || origin.index !== index) return;

        const pill = pillsRef.current[index];
        if (!pill) return;

        const dx = e.clientX - origin.startX;
        const dy = e.clientY - origin.startY;
        if (Math.hypot(dx, dy) > dragThresholdPx) {
          origin.moved = true;
        }

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        pill.x = origin.baseX + dx;
        pill.y = origin.baseY + dy;
        const clamped = clampToViewport(pill, vw, vh);
        pill.x = clamped.x;
        pill.y = clamped.y;
        applyTransform(index);
      },
      onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }

        const pill = pillsRef.current[index];
        if (pill) {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          if (!frozenRef.current) {
            bookRectRef.current = measureBookExclusionRect();
            resolveBookCollision(pill, bookRectRef.current, vw, vh);
          }
          applyTransform(index);
        }

        draggingIdxRef.current = null;
        setDraggingIdx(null);
        setTimeout(() => {
          dragOriginRef.current = null;
        }, 0);
      },
      wasDragged: () => Boolean(dragOriginRef.current?.moved),
    }),
    [applyTransform]
  );

  return {
    registerEl,
    getHandlers,
    hoveredIdx,
    draggingIdx,
  };
}
