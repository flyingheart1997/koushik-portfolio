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
    'inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-colors duration-200 shadow-[0_6px_18px_rgba(0,0,0,0.38)]',
  pageHeading:
    'text-lg sm:text-xl font-bold text-text-primary tracking-tight',
  pageEyebrow:
    'font-mono text-[10px] tracking-widest text-accent uppercase',
  bookCard:
    'rounded-xl border border-border-subtle bg-elevated/40 transition-colors hover:border-border-accent/55',
  iconBadge:
    'grid shrink-0 place-items-center rounded-lg border border-border-accent/50 bg-accent/10 text-accent',
} as const;
