/**
 * Distance (px) from the top of the container's scrollable content to the
 * element, using layout offsets only so CSS transforms (3D page flips) never
 * skew the result.
 */
export function getOffsetTopWithin(
  el: HTMLElement,
  container: HTMLElement
): number {
  let top = 0;
  let node: HTMLElement | null = el;
  while (node && node !== container) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

interface FollowScrollInput {
  targetTop: number;
  targetHeight: number;
  scrollTop: number;
  viewportHeight: number;
  /** Edge band (px) in which the target counts as "about to leave the view". */
  margin?: number;
}

/**
 * Returns the scrollTop that brings a target back into comfortable view, or
 * null when it is already visible (so we never scroll needlessly).
 * Targets leaving at the bottom land ~65% down; at the top, ~35% down.
 */
export function getFollowScrollTop({
  targetTop,
  targetHeight,
  scrollTop,
  viewportHeight,
  margin = 36,
}: FollowScrollInput): number | null {
  const targetBottom = targetTop + targetHeight;
  const viewBottom = scrollTop + viewportHeight;

  if (targetBottom > viewBottom - margin) {
    return Math.max(0, targetTop - viewportHeight * 0.65);
  }
  if (targetTop < scrollTop + margin) {
    return Math.max(0, targetTop - viewportHeight * 0.35);
  }
  return null;
}
