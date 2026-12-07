'use client';

import { Fragment, type ReactNode } from 'react';
import { GripVertical } from 'lucide-react';
import { uiClasses } from '@/styles/uiClasses';
import { HoverSweep, SWEEP_HOST_CLASS } from './HoverSweep';
import { cn } from '@/utils/cn';

interface FloatingPillProps {
  children: ReactNode;
  /** Accessible name (no visual tooltip is shown). */
  label: string;
  registerContainer: (el: HTMLDivElement | null) => void;
  active?: boolean;
  accent?: boolean;
  isHovered?: boolean;
  isDragging?: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
  wasDragged: () => boolean;
  onClick?: () => void;
  href?: string;
  download?: boolean | string;
  ariaLabel?: string;
}

/**
 * Pure presentational glass pill controlled by `useFreeRoamingPills` physics
 * and drag handlers, pausing cleanly on hover.
 */
export function FloatingPill({
  children,
  label,
  registerContainer,
  active = false,
  accent = false,
  isHovered = false,
  isDragging = false,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  wasDragged,
  onClick,
  href,
  download,
  ariaLabel,
}: FloatingPillProps) {
  const pillClass = cn(
    'group select-none touch-none text-text-muted hover:text-text-primary border-px',
    SWEEP_HOST_CLASS,
    uiClasses.roamingPill,
    'bg-surface/40 backdrop-blur-xl transition-all duration-200',
    isDragging
      ? 'cursor-grabbing scale-105'
      : cn('cursor-grab'),
    !active && 'hover:border-accent/65',
    active ? 'border-accent/65' : 'border-white/[0.12]'
  );

  const innerContent = (
    <Fragment>
      <HoverSweep />
      <GripVertical className="h-3 w-3 shrink-0 text-text-muted/45 transition-colors group-hover:text-accent" />
      {children}
    </Fragment>
  );

  return (
    <div
      ref={registerContainer}
      data-roaming-pill
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onFocus={onFocus}
      onBlur={onBlur}
      style={{ opacity: 0, willChange: 'transform' }}
      className={cn(
        // Resting pills sit beneath every screen/panel; a hovered or dragged
        // pill rises above everything, then drops back when released.
        'fixed top-0 left-0 z-0 p-1.5 hover:z-60',
        (isHovered || isDragging) && 'z-60'
      )}
    >
      {href ? (
        <a
          href={href}
          download={download}
          aria-label={ariaLabel ?? label}
          draggable={false}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={(e) => {
            if (wasDragged()) e.preventDefault();
          }}
          className={pillClass}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type="button"
          aria-label={ariaLabel ?? label}
          aria-pressed={active}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={() => {
            if (!wasDragged()) onClick?.();
          }}
          className={pillClass}
        >
          {innerContent}
        </button>
      )}
    </div>
  );
}
