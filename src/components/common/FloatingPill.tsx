'use client';

import type { ReactNode } from 'react';
import { GripVertical } from 'lucide-react';
import { uiClasses } from '@/styles/uiClasses';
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
    'group relative select-none touch-none',
    uiClasses.roamingPill,
    'bg-surface/70 backdrop-blur-xl transition-all duration-200',
    isDragging
      ? 'cursor-grabbing scale-105'
      : 'cursor-grab hover:border-accent/65 hover:shadow-[0_0_8px_var(--accent-glow)]',
    active &&
    'border-accent bg-elevated/90 text-text-primary shadow-[0_0_8px_var(--accent-glow)]',
    accent &&
    !active &&
    'border-border-accent bg-accent/15 text-text-primary hover:bg-accent/25',
    !active &&
    !accent &&
    'border-white/[0.12] text-text-muted hover:text-text-primary'
  );

  const innerContent = (
    <>
      <GripVertical className="h-3 w-3 shrink-0 text-text-muted/45 transition-colors group-hover:text-accent" />
      {children}
    </>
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
