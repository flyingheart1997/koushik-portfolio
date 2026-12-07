import { cn } from '@/utils/cn';

/**
 * Classes for the element that hosts a `HoverSweep`. `isolate` keeps the fill
 * above the host's own background but behind its content.
 */
export const SWEEP_HOST_CLASS = 'group/sweep relative isolate overflow-hidden';

interface HoverSweepProps {
  /** Fill colour; defaults to a soft accent wash. */
  className?: string;
}

/**
 * Colour fill that sweeps across its host from left to right while hovered or
 * focused, and slides back from right to left when the pointer leaves. Pure
 * CSS (a scaled bar), so it costs nothing while idle. The host must use
 * `SWEEP_HOST_CLASS`.
 */
export function HoverSweep({ className }: HoverSweepProps) {
  return (
    <span
      aria-hidden
      className={cn(
        '-z-10 pointer-events-none absolute inset-0 origin-left scale-x-0 bg-accent/15 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/sweep:scale-x-100 group-focus-visible/sweep:scale-x-100 motion-reduce:transition-none',
        className
      )}
    />
  );
}
