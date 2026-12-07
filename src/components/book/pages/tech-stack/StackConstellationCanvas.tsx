'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { ALL_DOMAINS_ID } from '@/data/techStackData';
import { getPentagonPoint, type SkillDomainWithMeta } from '@/utils/techStackHelpers';
import { cn } from '@/utils/cn';

interface StackConstellationCanvasProps {
  domains: SkillDomainWithMeta[];
  selectedDomainId: string;
  onSelectDomain: (id: string) => void;
  instant: boolean;
}

const CX = 150;
const CY = 86;
const MAX_R = 54;

/**
 * Interactive 5-axis SVG capability pentagon with continuous orbital sweep,
 * breathing capability polygon, and animated ambient vertex focus.
 */
export function StackConstellationCanvas({
  domains,
  selectedDomainId,
  onSelectDomain,
  instant,
}: StackConstellationCanvasProps) {
  const [ambientIdx, setAmbientIdx] = useState(0);

  useEffect(() => {
    if (!instant || selectedDomainId !== ALL_DOMAINS_ID) return;

    const timer = setInterval(() => {
      setAmbientIdx((prev) => (prev + 1) % Math.max(1, domains.length));
    }, 2600);
    return () => clearInterval(timer);
  }, [domains.length, instant, selectedDomainId]);

  const focusedIdx =
    selectedDomainId !== ALL_DOMAINS_ID
      ? domains.findIndex((d) => d.id === selectedDomainId)
      : ambientIdx;
  const activeDomain = domains[focusedIdx >= 0 ? focusedIdx : 0];

  const capabilityPoints = domains
    .map((dom, idx) => {
      const r = (dom.meta.depth / 100) * MAX_R;
      const pt = getPentagonPoint(idx, domains.length, r, CX, CY);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  return (
    <motion.div
      initial={instant ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: ANIMATION_TIMINGS.BOOK_REVEAL_DURATION_SEC,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative flex h-39 sm:h-40 w-full items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-primary-bg/70"
      style={{
        backgroundImage:
          'radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      <svg
        viewBox="0 0 300 172"
        className="h-full w-full max-w-[320px] select-none"
        fill="none"
      >
        {/* Rotating Dashed Outer Orbit Ring (CSS keyframes, pivots on its own center) */}
        <circle
          cx={CX}
          cy={CY}
          r={MAX_R + 14}
          stroke="var(--accent)"
          strokeOpacity="0.18"
          strokeWidth="1"
          strokeDasharray="3 5"
          className="svg-orbit-spin"
        />

        {/* Concentric Pentagon Web Rings */}
        {[0.55, 1].map((scale) => (
          <polygon
            key={scale}
            points={domains
              .map((_, i) => {
                const pt = getPentagonPoint(
                  i,
                  domains.length,
                  MAX_R * scale,
                  CX,
                  CY
                );
                return `${pt.x},${pt.y}`;
              })
              .join(' ')}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />
        ))}

        {/* Radial Axes */}
        {domains.map((dom, idx) => {
          const edgePt = getPentagonPoint(idx, domains.length, MAX_R, CX, CY);
          const isHot = idx === focusedIdx;
          return (
            <line
              key={dom.id}
              x1={CX}
              y1={CY}
              x2={edgePt.x}
              y2={edgePt.y}
              stroke={isHot ? 'var(--accent)' : 'rgba(255,255,255,0.08)'}
              strokeOpacity={isHot ? 0.65 : 1}
              strokeWidth={isHot ? 1.4 : 0.9}
            />
          );
        })}

        {/* Animated Capability Polygon (breathes around the pentagon center) */}
        <g
          className="svg-breathe"
          style={{ transformOrigin: `${CX}px ${CY}px` }}
        >
          <motion.polygon
            points={capabilityPoints}
            fill="var(--accent)"
            fillOpacity="0.15"
            stroke="var(--accent)"
            strokeWidth="1.6"
            initial={instant ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45 }}
          />
        </g>

        {/* Vertex Nodes & Interactive Labels */}
        {domains.map((dom, idx) => {
          const valR = (dom.meta.depth / 100) * MAX_R;
          const dotPt = getPentagonPoint(idx, domains.length, valR, CX, CY);
          const labelPt = getPentagonPoint(
            idx,
            domains.length,
            MAX_R + 21,
            CX,
            CY
          );
          const isHot = idx === focusedIdx;
          const isSelected = selectedDomainId === dom.id;

          return (
            <g
              key={dom.id}
              onClick={() => onSelectDomain(isSelected ? ALL_DOMAINS_ID : dom.id)}
              className="cursor-pointer"
            >
              {isHot && (
                <circle
                  cx={dotPt.x}
                  cy={dotPt.y}
                  r="8"
                  fill="var(--accent)"
                  fillOpacity="0.2"
                  className="svg-ping"
                />
              )}
              <circle
                cx={dotPt.x}
                cy={dotPt.y}
                r={isHot ? 4 : 3}
                fill={isHot ? 'var(--accent)' : 'var(--bg-surface)'}
                stroke="var(--accent)"
                strokeWidth="1.5"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor={
                  Math.abs(labelPt.x - CX) < 10
                    ? 'middle'
                    : labelPt.x > CX
                      ? 'start'
                      : 'end'
                }
                dominantBaseline="central"
                className={cn(
                  'font-mono text-[8.5px] uppercase tracking-wider transition-colors',
                  isHot ? 'fill-accent font-semibold' : 'fill-text-muted'
                )}
              >
                {dom.meta.radarLabel}
              </text>
            </g>
          );
        })}

        {/* Central Active Readout */}
        <circle
          cx={CX}
          cy={CY}
          r="19"
          fill="var(--bg-elevated)"
          stroke="var(--border-accent)"
          strokeWidth="1"
        />
        <text
          x={CX}
          y={CY}
          textAnchor="middle"
          dominantBaseline="central"
          className="font-mono text-[11px] font-bold fill-text-primary"
        >
          {activeDomain?.meta.depth ?? 94}%
        </text>
      </svg>

      {/* Subtle Corner Legend */}
      <span className="pointer-events-none absolute top-2 left-2.5 font-mono text-[8.5px] tracking-widest text-text-muted/80 uppercase">
        Capability Topology
      </span>
      <span className="pointer-events-none absolute bottom-2 right-2.5 font-mono text-[8.5px] text-accent/80">
        Tap vertex to focus
      </span>
    </motion.div>
  );
}
