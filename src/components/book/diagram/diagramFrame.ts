import type { CSSProperties } from 'react';

/** Shared look of the dotted flowchart canvas (live diagram and its skeleton). */
export const DIAGRAM_FRAME_CLASS =
  'relative w-full overflow-hidden rounded-xl border border-border-subtle bg-primary-bg/75';

export const DIAGRAM_FRAME_STYLE: CSSProperties = {
  backgroundImage:
    'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
  backgroundSize: '16px 16px',
};
