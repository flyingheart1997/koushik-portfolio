'use client';

import { motion } from 'framer-motion';
import { Check, Circle, Loader2 } from 'lucide-react';
import {
  SETUP_AGENTS,
  SETUP_PROJECT_NAME,
  SETUP_SPEC_ROWS,
  SETUP_STEPS,
} from '@/data/builderSteps';
import { useBuilderStore } from '@/store/useBuilderStore';
import { uiClasses } from '@/styles/uiClasses';
import { cn } from '@/utils/cn';

const AGENT_NAME_BY_ID = Object.fromEntries(
  SETUP_AGENTS.map((agent) => [agent.id, agent.name])
);
const STACK_SUMMARY = SETUP_SPEC_ROWS.slice(0, 5)
  .map((row) => row.value.split(' · ')[0])
  .join(' · ');

const ORBIT_BOX_SIZE = 440;
const CENTER = ORBIT_BOX_SIZE / 2; // 220
const INNER_EDGE_R = 72;
const RING_RADIUS = 172;
const NODE_OUTER_R = RING_RADIUS - 22;
const GAUGE_RADIUS = 58;
const GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS;

export function EnvironmentSetupScreen() {
  const progress = useBuilderStore((state) => state.setupProgress);
  const activeStepIndex = useBuilderStore(
    (state) => state.setupActiveStepIndex
  );
  const completedSteps = useBuilderStore((state) => state.setupCompletedSteps);
  const fileCount = useBuilderStore((state) => state.setupFileCount);

  const dashOffset =
    GAUGE_CIRCUMFERENCE - (progress / 100) * GAUGE_CIRCUMFERENCE;

  return (
    <motion.div
      key="orbital-setup"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none relative z-10 flex min-h-screen w-full items-center justify-center overflow-hidden px-4 py-8"
    >
      {/* Ambient Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[150px]"
        style={{ background: 'var(--accent-glow)' }}
      />

      <div className="pointer-events-none relative z-10 flex w-full max-w-6xl flex-col items-center justify-center gap-10 lg:flex-row lg:gap-16">
        {/* Left: Orbital Radial Agent Ring with Flowing Animated SVG Connectors */}
        <div className="pointer-events-auto relative flex h-[340px] w-[340px] sm:h-[440px] sm:w-[440px] shrink-0 items-center justify-center">
          <div className="relative h-[440px] w-[440px] scale-[0.77] sm:scale-100 origin-center">
            <svg
              viewBox={`0 0 ${ORBIT_BOX_SIZE} ${ORBIT_BOX_SIZE}`}
              className="pointer-events-none absolute inset-0 h-full w-full"
              fill="none"
            >
              <circle
                cx={CENTER}
                cy={CENTER}
                r={RING_RADIUS}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <circle
                cx={CENTER}
                cy={CENTER}
                r={122}
                stroke="rgba(255,255,255,0.04)"
                strokeWidth="1"
              />

              {/* Full-Length Animated Radial SVG Connectors (Zero Floating Dots) */}
              {SETUP_STEPS.map((node, index) => {
                const angleRad =
                  ((index / SETUP_STEPS.length) * 360 - 90) * (Math.PI / 180);
                const x1 = CENTER + Math.cos(angleRad) * INNER_EDGE_R;
                const y1 = CENTER + Math.sin(angleRad) * INNER_EDGE_R;
                const x2 = CENTER + Math.cos(angleRad) * NODE_OUTER_R;
                const y2 = CENTER + Math.sin(angleRad) * NODE_OUTER_R;

                const isDone = completedSteps.includes(index);
                const isActive = activeStepIndex === index && !isDone;

                return (
                  <g key={node.id}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={
                        isDone ? 'var(--accent)' : 'rgba(255,255,255,0.09)'
                      }
                      strokeOpacity={isDone ? 0.65 : 1}
                      strokeWidth={isDone ? 1.75 : 1}
                      strokeDasharray={isDone ? undefined : '3 5'}
                    />

                    {isActive && (
                      <motion.line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="var(--accent)"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeDasharray="6 6"
                        initial={{ strokeDashoffset: 24, opacity: 0.7 }}
                        animate={{ strokeDashoffset: 0, opacity: 1 }}
                        transition={{
                          repeat: Infinity,
                          duration: 0.7,
                          ease: 'linear',
                        }}
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Central Glowing Progress Ring */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-36 w-36 items-center justify-center rounded-full border border-border-accent bg-surface/95 shadow-[0_0_40px_var(--accent-glow)]">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r={GAUGE_RADIUS}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="6"
                />
                <motion.circle
                  cx="64"
                  cy="64"
                  r={GAUGE_RADIUS}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={GAUGE_CIRCUMFERENCE}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold tracking-tight text-text-primary tabular-nums">
                  {progress}%
                </span>
                <span className="mt-0.5 font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
                  SETTING UP
                </span>
              </div>
            </div>

            {/* 8 Radial Step Nodes — Circle Strictly Centered at Exact (left, top) */}
            {SETUP_STEPS.map((node, index) => {
              const angleRad =
                ((index / SETUP_STEPS.length) * 360 - 90) * (Math.PI / 180);
              const left = CENTER + Math.cos(angleRad) * RING_RADIUS;
              const top = CENTER + Math.sin(angleRad) * RING_RADIUS;
              const isDone = completedSteps.includes(index);
              const isActive = activeStepIndex === index && !isDone;

              return (
                <div
                  key={node.id}
                  style={{ left: `${left}px`, top: `${top}px` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <motion.div
                    animate={isActive ? { scale: [1, 1.09, 1] } : { scale: 1 }}
                    transition={
                      isActive
                        ? { repeat: Infinity, duration: 1.5 }
                        : { duration: 0.25 }
                    }
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-full border text-xs font-mono font-semibold transition-all duration-300',
                      isDone &&
                        'border-accent/70 bg-accent/15 text-accent shadow-[0_0_14px_var(--accent-glow)]',
                      isActive &&
                        'border-accent bg-accent/20 text-text-primary shadow-[0_0_20px_var(--accent-glow)]',
                      !isDone &&
                        !isActive &&
                        'border-border-subtle bg-surface text-text-muted'
                    )}
                  >
                    {isDone ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      String(index + 1).padStart(2, '0')
                    )}
                  </motion.div>

                  <span
                    className={cn(
                      'absolute top-full left-1/2 -translate-x-1/2 mt-1.5 font-mono text-[9px] tracking-wider uppercase whitespace-nowrap',
                      isDone || isActive
                        ? 'text-text-primary'
                        : 'text-text-muted'
                    )}
                  >
                    {node.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: "Agents are working..." Card Showing ALL 8 Tasks Upfront */}
        <div
          className={`${uiClasses.studioCard} pointer-events-auto w-full max-w-md p-5 sm:p-6`}
        >
          <div className="flex items-center justify-between border-b border-border-subtle pb-3.5">
            <div className="flex items-center gap-2.5">
              <Loader2 className="h-4 w-4 animate-spin text-accent" />
              <span className="text-sm font-semibold text-text-primary">
                Setting up workspace
              </span>
            </div>
            <span className="font-mono text-xs text-text-muted">
              FILES{' '}
              <span className="font-bold text-text-primary tabular-nums">
                {fileCount}
              </span>
            </span>
          </div>

          <div className="mt-3 space-y-0.5">
            <p className="font-mono text-[11px] text-text-primary">
              {SETUP_PROJECT_NAME}
            </p>
            <p className="text-[11px] text-text-muted">
              {STACK_SUMMARY} · {SETUP_AGENTS.length} agents ·{' '}
              {SETUP_STEPS.length} steps
            </p>
          </div>

          <ul className="mt-3 space-y-2">
            {SETUP_STEPS.map((node, index) => {
              const isDone = completedSteps.includes(index);
              const isActive = activeStepIndex === index && !isDone;

              return (
                <li
                  key={node.id}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs transition-colors duration-300',
                    isActive
                      ? 'bg-accent/10 text-text-primary font-medium'
                      : isDone
                        ? 'text-text-muted/70'
                        : 'text-text-muted/45'
                  )}
                >
                  {isDone ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-accent" />
                  ) : isActive ? (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-accent" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0 text-text-muted/35" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug">{node.title}</span>
                    {isActive && (
                      <span className="mt-0.5 block text-[11px] leading-snug text-text-muted">
                        {node.detail}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-text-muted/80">
                    {AGENT_NAME_BY_ID[node.agentId]}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
