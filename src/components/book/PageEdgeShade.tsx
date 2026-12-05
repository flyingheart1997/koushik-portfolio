import { cn } from '@/utils/cn';

interface PageEdgeShadeProps {
  /** Which edge of the leaf sits against the spine. */
  edge: 'left' | 'right';
  className?: string;
}

/**
 * Soft spine shadow laid over a turning leaf so it reads as a thick sheet of
 * paper instead of a flat, see-through card.
 */
export function PageEdgeShade({ edge, className }: PageEdgeShadeProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-y-0 w-10 from-black/35 via-black/10 to-transparent',
        edge === 'left'
          ? 'left-0 bg-gradient-to-r'
          : 'right-0 bg-gradient-to-l',
        className
      )}
    />
  );
}
