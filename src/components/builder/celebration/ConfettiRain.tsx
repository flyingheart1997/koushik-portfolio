'use client';

import { motion } from 'framer-motion';
import { seededRandom } from '@/utils/seededRandom';
import { CONFETTI_COLORS } from './confettiConfig';

interface ConfettiRainProps {
  /** Seconds before the first piece starts falling. */
  delaySec?: number;
}

const PIECE_COUNT = 80;

const PIECES = Array.from({ length: PIECE_COUNT }, (_, i) => {
  const sway = 2 + seededRandom(i + 11) * 4;
  return {
    id: i,
    left: seededRandom(i + 1) * 100,
    sway: seededRandom(i + 21) > 0.5 ? sway : -sway,
    rotate: (seededRandom(i + 31) - 0.5) * 1080,
    width: 6 + Math.round(seededRandom(i + 41) * 6),
    delay: seededRandom(i + 51) * 1.8,
    duration: 2.6 + seededRandom(i + 61) * 1.4,
    color: CONFETTI_COLORS[(i * 5) % CONFETTI_COLORS.length],
  };
});

/**
 * Paper confetti falling across the whole screen. Pieces sway, spin and flip
 * edge-on like real paper; only transform and opacity are animated.
 */
export function ConfettiRain({ delaySec = 0 }: ConfettiRainProps) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {PIECES.map((piece) => {
        const start = delaySec + piece.delay;
        return (
          <motion.span
            key={piece.id}
            initial={{ opacity: 0, y: '-8vh', x: '0vw' }}
            animate={{
              y: ['-8vh', '108vh'],
              x: ['0vw', `${piece.sway}vw`, `${-piece.sway / 2}vw`],
              rotate: piece.rotate,
              scaleX: [1, 0.15, 1, 0.15, 1],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: piece.duration,
              delay: start,
              ease: 'linear',
              x: {
                duration: piece.duration,
                delay: start,
                ease: 'easeInOut',
              },
              opacity: {
                duration: piece.duration,
                delay: start,
                times: [0, 0.05, 0.85, 1],
              },
            }}
            style={{
              left: `${piece.left}%`,
              width: piece.width,
              height: piece.width * 1.7,
            }}
            className={`absolute top-0 rounded-[2px] ${piece.color}`}
          />
        );
      })}
    </div>
  );
}
