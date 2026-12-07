'use client';

import { useId, useMemo } from 'react';
import { Download, MapPin, RotateCcw } from 'lucide-react';
import { HoverSweep, SWEEP_HOST_CLASS } from '@/components/common/HoverSweep';
import { BACK_COVER } from '@/data/backCoverData';
import { useBuilderStore } from '@/store/useBuilderStore';
import { createQrMatrix, type QrMatrix } from '@/utils/qrMatrix';
import { cn } from '@/utils/cn';

const QR_QUIET_ZONE_MODULES = 2;

/** Dark modules as one SVG path, so the code is a single element instead of hundreds. */
function qrPath({ size, isDark }: QrMatrix): string {
  let d = '';
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (isDark(row, col)) d += `M${col} ${row}h1v1h-1z`;
    }
  }
  return d;
}

/** Smooth arcs under a word (viewBox 0 0 100 8): a smile, and its mirror image, an arch. */
const CURVE_PATH = {
  smile: 'M1 1 Q 50 9 99 1',
  arch: 'M1 7.5 Q 50 -4 99 7.5',
} as const;

function CurveUnderline({ shape = 'smile' }: { shape?: keyof typeof CURVE_PATH }) {
  const gradientId = useId();
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 8"
      preserveAspectRatio="none"
      className={cn(
        'absolute inset-x-0 h-1.5 w-full overflow-visible',
        shape === 'arch' ? '-bottom-2' : '-bottom-1.5'
      )}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-secondary)" />
        </linearGradient>
      </defs>
      <path
        d={CURVE_PATH[shape]}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/**
 * Right-hand back cover, the closing page of the monograph. Mirrors the front
 * cover's frame: a closing line, the two calls to action, a QR code to
 * LinkedIn, and a colophon.
 */
type BackCoverSide = 'left' | 'right' | 'single';

export function BackCover({ side = 'right' }: { side?: BackCoverSide }) {
  const replayBuild = useBuilderStore((state) => state.replayBuild);

  const qr = useMemo(() => createQrMatrix(BACK_COVER.qrHref), []);
  const qrViewBox = qr.size + QR_QUIET_ZONE_MODULES * 2;
  const qrD = useMemo(() => qrPath(qr), [qr]);

  return (
    <div
      className={cn(
        'relative flex h-full w-full flex-col justify-between overflow-hidden border border-border-accent bg-linear-to-br from-primary-bg via-book-paper to-elevated p-6 sm:p-8',
        side === 'left' && 'rounded-l-2xl rounded-r-md',
        side === 'right' && 'rounded-r-2xl rounded-l-md',
        side === 'single' && 'rounded-2xl'
      )}
    >
      {/* Spine seam: on the inner edge of the page it sits on */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute top-0 bottom-0 w-4',
          side === 'left'
            ? 'right-0 bg-linear-to-l from-black/55 via-white/5 to-transparent'
            : 'left-0 bg-linear-to-r from-black/55 via-white/5 to-transparent'
        )}
      />

      <div className="relative z-10 flex items-center justify-between pr-2">
        <span className="font-mono text-[10px] tracking-[0.22em] text-accent uppercase">
          {BACK_COVER.eyebrow}
        </span>
        <span className="relative mb-1.5 inline-block font-mono text-[12px]">
          <span className="bg-linear-to-r from-accent via-text-primary to-accent-secondary bg-clip-text text-transparent">
            {BACK_COVER.name}
          </span>
          <CurveUnderline shape="arch" />
        </span>
      </div>

      <div className="relative z-10 flex flex-col items-center space-y-5 text-center pr-2">
        <div className="h-px w-14 bg-accent/70" />
        <p className="max-w-sm bg-linear-to-r from-accent via-text-primary to-accent-secondary bg-clip-text pb-1 text-xl leading-snug font-bold tracking-tight text-transparent sm:text-2xl">
          {BACK_COVER.closingLine}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <a
            href={BACK_COVER.resumeHref}
            download={BACK_COVER.resumeDownloadName}
            className={cn(
              SWEEP_HOST_CLASS,
              'inline-flex items-center gap-1.5 rounded-full border border-border-accent bg-accent/10 px-3.5 py-2 font-mono text-[11px] font-medium text-accent'
            )}
          >
            <HoverSweep className="bg-accent/25" />
            <Download className="h-3.5 w-3.5" />
            Download Resume
          </a>
          <button
            type="button"
            onClick={replayBuild}
            className={cn(
              SWEEP_HOST_CLASS,
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-surface/90 px-3.5 py-2 font-mono text-[11px] font-medium text-text-primary transition-colors hover:border-border-accent'
            )}
          >
            <HoverSweep />
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Build
          </button>
        </div>

        <figure className="flex flex-col items-center gap-2">
          <div className="rounded-xl bg-white p-2 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
            <svg
              role="img"
              aria-label={`${BACK_COVER.qrCaptionLead} ${BACK_COVER.qrCaptionHighlight}`}
              viewBox={`0 0 ${qrViewBox} ${qrViewBox}`}
              shapeRendering="crispEdges"
              className="h-24 w-24 sm:h-28 sm:w-28"
            >
              <path
                fill="#0b0f14"
                transform={`translate(${QR_QUIET_ZONE_MODULES} ${QR_QUIET_ZONE_MODULES})`}
                d={qrD}
              />
            </svg>
          </div>
          <figcaption className="font-mono text-[10px] tracking-widest text-text-muted uppercase">
            {BACK_COVER.qrCaptionLead}{' '}
            <a
              href={BACK_COVER.qrHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${BACK_COVER.name}'s LinkedIn profile`}
              className="relative inline-block cursor-pointer font-semibold transition-opacity hover:opacity-80"
            >
              <span className="bg-linear-to-r from-accent to-accent-secondary bg-clip-text text-transparent">
                {BACK_COVER.qrCaptionHighlight}
              </span>
              <CurveUnderline />
            </a>
          </figcaption>
        </figure>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-3 border-t border-border-subtle pt-3 pr-2">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-wide text-text-muted">
          <span
            aria-hidden
            className="h-1.5 w-1.5 rounded-full bg-linear-to-br from-accent to-accent-secondary"
          />
          {BACK_COVER.footer}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface/60 px-2.5 py-1 font-mono text-[10px] text-text-muted">
          <MapPin className="h-3 w-3 text-accent" />
          {BACK_COVER.location}
        </span>
      </div>
    </div>
  );
}
