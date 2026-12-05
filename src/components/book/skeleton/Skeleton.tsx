import { cn } from '@/utils/cn';

interface SkeletonProps {
  className?: string;
}

/** Single shimmering bar; size it through `className` (height, width, radius). */
export function SkeletonLine({ className }: SkeletonProps) {
  return (
    <span
      aria-hidden
      className={cn('skeleton block h-2.5 rounded-md', className)}
    />
  );
}

/** Rounded placeholder for cards, chips and whole widgets. */
export function SkeletonBlock({ className }: SkeletonProps) {
  return <div aria-hidden className={cn('skeleton rounded-xl', className)} />;
}

const PARAGRAPH_WIDTHS = ['w-full', 'w-full', 'w-11/12', 'w-full', 'w-3/5'];

interface SkeletonParagraphProps extends SkeletonProps {
  lines?: number;
}

/** Block of text lines with a shorter last line. */
export function SkeletonParagraph({
  lines = 4,
  className,
}: SkeletonParagraphProps) {
  return (
    <div aria-hidden className={cn('space-y-2', className)}>
      {Array.from({ length: lines }, (_, i) => (
        <SkeletonLine
          key={i}
          className={
            i === lines - 1
              ? 'w-3/5'
              : PARAGRAPH_WIDTHS[i % (PARAGRAPH_WIDTHS.length - 1)]
          }
        />
      ))}
    </div>
  );
}
