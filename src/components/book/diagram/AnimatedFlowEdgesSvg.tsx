'use client';

import { motion } from 'framer-motion';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import type { MeasuredLine } from '@/types/diagram';

interface AnimatedFlowEdgesSvgProps {
  svgSize: { width: number; height: number };
  lines: MeasuredLine[];
  visible: boolean;
  instant: boolean;
}

/**
 * Renders DOM-measured cubic bezier edges with continuous animated signal
 * packets gliding along every flow connection.
 */
export function AnimatedFlowEdgesSvg({
  svgSize,
  lines,
  visible,
  instant,
}: AnimatedFlowEdgesSvgProps) {
  return (
    <svg
      width={svgSize.width}
      height={svgSize.height}
      viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
      className="pointer-events-none absolute inset-0 h-full w-full"
      fill="none"
    >
      {visible &&
        lines.map((line, index) => {
          const midY = (line.y1 + line.y2) / 2;
          const d = `M ${line.x1} ${line.y1} C ${line.x1} ${midY}, ${line.x2} ${midY}, ${line.x2} ${line.y2}`;

          return (
            <g key={line.id}>
              {/* Base Curve Path */}
              <motion.path
                d={d}
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeOpacity="0.45"
                strokeLinecap="round"
                initial={{ pathLength: instant ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: ANIMATION_TIMINGS.DIAGRAM_EDGE_DRAW_SEC,
                  delay: instant
                    ? 0
                    : index * ANIMATION_TIMINGS.DIAGRAM_EDGE_STAGGER_SEC,
                  ease: 'easeInOut',
                }}
              />

              {/* Subtle Dashed Signal Pulse */}
              <path
                d={d}
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeOpacity="0.6"
                strokeDasharray="4 10"
                strokeLinecap="round"
                className="diagram-flow-dash"
              />

              {/* Continuous Traveling Data Packet */}
              <circle r="2.6" fill="var(--accent)" opacity="0.95">
                <animateMotion
                  dur="3.1s"
                  begin={`${index * 0.55}s`}
                  repeatCount="indefinite"
                  path={d}
                />
              </circle>
            </g>
          );
        })}
    </svg>
  );
}
