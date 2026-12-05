'use client';

import { motion } from 'framer-motion';
import { ConfettiBurst } from './celebration/ConfettiBurst';
import { ConfettiRain } from './celebration/ConfettiRain';

const BADGE_DELAY_SEC = 0.15;
const RING_DRAW_SEC = 0.8;
const CHECK_DRAW_SEC = 0.45;
const CHECK_DELAY_SEC = BADGE_DELAY_SEC + RING_DRAW_SEC;
const BURST_DELAY_SEC = CHECK_DELAY_SEC + 0.1;
const PULSE_RING_COUNT = 2;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * Full-screen "build complete" moment between the AI build and the book
 * reveal: a ring that draws itself into a glowing check mark, pulse rings, a
 * confetti burst and paper confetti raining over the whole screen, with no
 * text or UI chrome.
 */
export function CelebrationScreen() {
  return (
    <motion.div
      key="celebration"
      aria-label="Build complete"
      role="status"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className="pointer-events-none relative z-10 flex min-h-screen w-full items-center justify-center overflow-hidden"
    >
      {/* Ambient glow that swells as the badge lands */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 0.45, scale: 1 }}
        transition={{ duration: 1.6, delay: BADGE_DELAY_SEC, ease: EASE_OUT }}
        className="pointer-events-none absolute top-1/2 left-1/2 h-150 w-150 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[140px]"
        style={{ background: 'var(--accent-glow)' }}
      />

      <ConfettiRain delaySec={BURST_DELAY_SEC} />

      <div className="relative grid h-40 w-40 place-items-center">
        {Array.from({ length: PULSE_RING_COUNT }, (_, ring) => (
          <motion.span
            key={ring}
            aria-hidden
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: [0, 0.5, 0], scale: [1, 2.4] }}
            transition={{
              duration: 1.8,
              delay: BADGE_DELAY_SEC + RING_DRAW_SEC + ring * 0.45,
              repeat: 1,
              ease: 'easeOut',
            }}
            className="absolute inset-0 rounded-full border border-accent"
          />
        ))}

        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: 'spring',
            stiffness: 220,
            damping: 18,
            delay: BADGE_DELAY_SEC,
          }}
          className="absolute inset-0 rounded-full border border-border-accent bg-surface/90 shadow-[0_0_56px_var(--accent-glow)]"
        />

        {/* Halo that flares as the check is drawn, then keeps breathing */}
        <motion.span
          aria-hidden
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{
            opacity: [0, 0.8, 0.35, 0.5, 0.35],
            scale: [0.8, 1.25, 1.1, 1.18, 1.1],
          }}
          transition={{
            duration: 3.2,
            delay: CHECK_DELAY_SEC,
            times: [0, 0.14, 0.4, 0.7, 1],
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
          className="absolute inset-2 rounded-full bg-accent blur-2xl"
        />

        <svg
          viewBox="0 0 112 112"
          className="relative h-40 w-40 drop-shadow-[0_0_10px_var(--accent)]"
          fill="none"
        >
          <motion.circle
            cx="56"
            cy="56"
            r="50"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: RING_DRAW_SEC,
              delay: BADGE_DELAY_SEC + 0.1,
              ease: 'easeInOut',
            }}
            className="origin-center -rotate-90"
          />
          <motion.path
            d="M36 58 L50 72 L78 42"
            stroke="var(--accent)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: CHECK_DRAW_SEC,
              delay: CHECK_DELAY_SEC,
              ease: 'easeOut',
            }}
          />
        </svg>

        <ConfettiBurst delaySec={BURST_DELAY_SEC} />
      </div>
    </motion.div>
  );
}
