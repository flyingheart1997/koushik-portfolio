'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import { LiveWrittenLine } from '@/components/book/LiveWrittenLine';
import type { FlowNode } from '@/types/diagram';
import { cn } from '@/utils/cn';

interface SequentialFlowNodeCardProps {
  node: FlowNode;
  instant: boolean;
  isHighlighted?: boolean;
  onDone: () => void;
}

/**
 * Renders an individual interactive flowchart node card with sequential
 * tag -> title -> subtitle reveal and live hover/highlight feedback.
 */
export function SequentialFlowNodeCard({
  node,
  instant,
  isHighlighted = false,
  onDone,
}: SequentialFlowNodeCardProps) {
  const [subStep, setSubStep] = useState(0);

  return (
    <motion.div
      data-node-id={node.id}
      initial={instant ? false : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: isHighlighted ? 1.02 : 1 }}
      whileHover={{ y: -2 }}
      transition={{
        duration: ANIMATION_TIMINGS.DIAGRAM_NODE_ENTER_SEC,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{
        left: `${node.x}%`,
        top: `${node.y}%`,
        width: `${node.width}%`,
      }}
      className={cn(
        'absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border px-2.5 py-2 shadow-sm transition-shadow duration-300',
        isHighlighted
          ? 'border-accent bg-elevated ring-2 ring-accent/55 shadow-[0_0_24px_var(--accent-glow)] z-10'
          : node.accent
            ? 'border-border-accent bg-elevated hover:shadow-[0_0_16px_var(--accent-glow)]'
            : 'border-border-subtle bg-surface hover:border-border-accent/55'
      )}
    >
      {node.hasTopHandle && (
        <span
          data-handle={`${node.id}-top`}
          aria-hidden
          className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full border border-accent bg-book-paper"
        />
      )}

      <p className="font-mono text-[9px] font-semibold tracking-wider text-accent uppercase truncate">
        <LiveWrittenLine
          text={node.tag}
          visible
          instant={instant}
          charsPerSec={ANIMATION_TIMINGS.DIAGRAM_NODE_TEXT_CPS}
          onComplete={() => setSubStep((s) => Math.max(s, 1))}
        />
      </p>

      {(instant || subStep >= 1) && (
        <p className="mt-0.5 text-[11px] font-semibold text-text-primary leading-tight">
          <LiveWrittenLine
            text={node.title}
            visible
            instant={instant}
            charsPerSec={ANIMATION_TIMINGS.DIAGRAM_NODE_TEXT_CPS}
            onComplete={() => {
              if (!node.subtitle) {
                onDone();
              } else {
                setSubStep((s) => Math.max(s, 2));
              }
            }}
          />
        </p>
      )}

      {node.subtitle && (instant || subStep >= 2) && (
        <p className="mt-0.5 text-[9.5px] text-text-muted leading-snug">
          <LiveWrittenLine
            text={node.subtitle}
            visible
            instant={instant}
            charsPerSec={ANIMATION_TIMINGS.DIAGRAM_NODE_TEXT_CPS}
            onComplete={onDone}
          />
        </p>
      )}

      {node.hasBottomHandle && (
        <span
          data-handle={`${node.id}-bottom`}
          aria-hidden
          className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full border border-accent bg-book-paper"
        />
      )}
    </motion.div>
  );
}
