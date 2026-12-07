/**
 * Reusable style class maps to keep UI components clean, DRY, and theme-consistent.
 */
export const uiClasses = {
  studioCard:
    'rounded-2xl border border-border-subtle bg-surface/90 backdrop-blur-md shadow-[0_16px_48px_rgba(0,0,0,0.45)]',
  checklistCard:
    'rounded-xl border border-border-subtle bg-elevated/85 px-3.5 py-3',
  pillBadge:
    'inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-elevated px-3 py-1 text-xs font-medium text-text-muted',
  accentPill:
    'inline-flex items-center gap-1.5 rounded-full border border-border-accent bg-accent/10 px-3 py-1 text-xs font-medium text-accent',
  roamingPill:
    'inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-colors duration-200',
  pageHeading:
    'text-lg sm:text-xl font-bold text-text-primary tracking-tight',
  pageEyebrow:
    'font-mono text-[10px] tracking-widest text-accent uppercase',
  bookCard:
    'rounded-xl border border-border-subtle bg-elevated/40 transition-colors hover:border-border-accent/55',
  /**
   * Soft glass tool chip: fully rounded, a faint top-lit gradient and a hairline
   * highlight. Deliberately no outer shadow or bright edge (harsh on the eyes),
   * and no backdrop-filter (flickers on the 3D page leaf).
   */
  glassChip:
    'inline-flex items-center gap-1 rounded-full border border-white/10 bg-linear-to-b from-white/[0.07] to-accent/12 px-2 py-1 text-[10px] leading-none  text-text-primary transition-colors border-border-accent/70 to-accent/20',
  glassChipActive:
    'inline-flex items-center gap-1 rounded-full border border-accent/80 bg-linear-to-b from-accent to-accent/85 px-2 py-1 text-[10px] leading-none text-primary-bg',
  /** Text filled with the theme's accent gradient. */
  gradientText:
    'bg-linear-to-r from-accent to-accent-secondary bg-clip-text text-transparent',
  iconBadge:
    'grid shrink-0 place-items-center rounded-lg border border-border-accent/50 bg-accent/10 text-accent',
} as const;
