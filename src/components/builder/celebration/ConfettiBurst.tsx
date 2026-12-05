'use client';

import { motion } from 'framer-motion';
import { seededRandom } from '@/utils/seededRandom';
import { CONFETTI_COLORS } from './confettiConfig';

interface ConfettiBurstProps {
  /** Seconds before the burst fires. */
  delaySec?: number;
}

const PARTICLE_COUNT = 90;
const PEAK_TIME = 0.4;

/** Distances are viewport units, so the burst always reaches the screen edges. */
const PARTICLES = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
  const angle = seededRandom(i + 1) * Math.PI * 2;
  const reach = 26 + seededRandom(i + 51) * 40;
  return {
    id: i,
    dx: Math.cos(angle) * reach * 1.15,
    peak: Math.sin(angle) * reach * 0.9,
    fall: 14 + seededRandom(i + 101) * 26,
    rotate: (seededRandom(i + 151) - 0.5) * 900,
    size: 5 + Math.round(seededRandom(i + 201) * 6),
    round: seededRandom(i + 251) > 0.65,
    delay: seededRandom(i + 301) * 0.2,
    duration: 2 + seededRandom(i + 351) * 1.2,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  };
});

/**
 * One-shot confetti explosion fired from its own centre in every direction.
 * Only transform and opacity animate, so each piece stays on the compositor.
 */
export function ConfettiBurst({ delaySec = 0 }: ConfettiBurstProps) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 h-0 w-0"
    >
      {PARTICLES.map((particle) => {
        const start = delaySec + particle.delay;
        return (
          <motion.span
            key={particle.id}
            initial={{ opacity: 0, x: '0vw', y: '0vh', rotate: 0, scale: 0.4 }}
            animate={{
              x: ['0vw', `${particle.dx * 0.75}vw`, `${particle.dx}vw`],
              y: [
                '0vh',
                `${particle.peak}vh`,
                `${particle.peak + particle.fall}vh`,
              ],
              rotate: particle.rotate,
              scale: [0.4, 1, 0.8],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: particle.duration,
              delay: start,
              times: [0, PEAK_TIME, 1],
              ease: ['easeOut', 'easeIn'],
              opacity: {
                duration: particle.duration,
                delay: start,
                times: [0, 0.08, 0.75, 1],
              },
            }}
            style={{ width: particle.size, height: particle.size * 1.6 }}
            className={`absolute ${particle.round ? 'rounded-full' : 'rounded-[2px]'} ${particle.color}`}
          />
        );
      })}
    </div>
  );
}
