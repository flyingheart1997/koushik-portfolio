import { cn } from '@/utils/cn';
import { SkeletonBlock, SkeletonLine, SkeletonParagraph } from './Skeleton';

interface CountProps {
  count?: number;
  className?: string;
}

/** Eyebrow + heading placeholder shared by every page header. */
export function PageHeaderSkeleton({ headingClass = 'h-6 w-3/4' }) {
  return (
    <div aria-hidden className="space-y-2">
      <SkeletonLine className="h-2 w-1/3" />
      <SkeletonLine className={cn('rounded-lg', headingClass)} />
    </div>
  );
}

/** Small uppercase section label placeholder. */
export function SectionLabelSkeleton() {
  return <SkeletonLine className="h-2 w-28" />;
}

/** One checklist row (tick dot + two text lines). */
export function ListItemSkeleton() {
  return (
    <div aria-hidden className="flex items-start gap-2 px-1.5 py-0.5">
      <SkeletonLine className="mt-0.5 h-3 w-3 shrink-0 rounded-full" />
      <div className="flex-1 space-y-1.5">
        <SkeletonLine className="h-2 w-full" />
        <SkeletonLine className="h-2 w-2/3" />
      </div>
    </div>
  );
}

/** Two-column grid of checklist rows (deliverables, pillars). */
export function ListGridSkeleton({ count = 4, className }: CountProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'grid grid-cols-1 gap-x-3 gap-y-2.5 sm:grid-cols-2',
        className
      )}
    >
      {Array.from({ length: count }, (_, i) => (
        <ListItemSkeleton key={i} />
      ))}
    </div>
  );
}

/** Whole bordered section: label + checklist grid. */
export function ListSectionSkeleton({ count = 4 }: CountProps) {
  return (
    <div
      aria-hidden
      className="space-y-2.5 border-t border-border-subtle pt-3.5"
    >
      <SectionLabelSkeleton />
      <ListGridSkeleton count={count} />
    </div>
  );
}

/** Award card placeholder (badge row, title, description). */
export function AwardCardSkeleton() {
  return (
    <div
      aria-hidden
      className="space-y-2.5 rounded-xl border border-border-subtle p-3"
    >
      <div className="flex items-center justify-between">
        <SkeletonLine className="h-8 w-8 rounded-lg" />
        <SkeletonLine className="h-2 w-12" />
      </div>
      <SkeletonLine className="h-3 w-4/5" />
      <SkeletonParagraph lines={3} />
    </div>
  );
}

/** Education card placeholder (icon badge, degree, institution). */
export function EducationCardSkeleton() {
  return (
    <div
      aria-hidden
      className="flex items-center gap-3 rounded-xl border border-border-subtle p-3"
    >
      <SkeletonLine className="h-9 w-9 shrink-0 rounded-lg" />
      <div className="flex-1 space-y-2">
        <SkeletonLine className="h-3 w-3/4" />
        <SkeletonLine className="h-2 w-1/2" />
      </div>
      <SkeletonLine className="h-11 w-11 shrink-0 rounded-full" />
    </div>
  );
}

/** Contact / resume card placeholder. */
export function ContactCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'flex items-center gap-2.5 rounded-xl border border-border-subtle px-3 py-2',
        className
      )}
    >
      <SkeletonLine className="h-7 w-7 shrink-0 rounded-lg" />
      <div className="flex-1 space-y-1.5">
        <SkeletonLine className="h-1.5 w-1/4" />
        <SkeletonLine className="h-2 w-3/4" />
      </div>
    </div>
  );
}

export { SkeletonBlock };
