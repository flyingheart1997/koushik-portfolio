export interface RoamingPillSeed {
  xFraction: number;
  yFraction: number;
  vx: number;
  vy: number;
  seedPhase: number;
}

export const ROAMING_PILL_SEEDS: RoamingPillSeed[] = [
  { xFraction: 0.05, yFraction: 0.06, vx: 34, vy: 26, seedPhase: 0.2 },
  { xFraction: 0.36, yFraction: 0.06, vx: -28, vy: 28, seedPhase: 1.7 },
  { xFraction: 0.14, yFraction: 0.90, vx: 32, vy: -24, seedPhase: 3.1 },
  { xFraction: 0.82, yFraction: 0.08, vx: -34, vy: 26, seedPhase: 4.4 },
  { xFraction: 0.84, yFraction: 0.90, vx: -28, vy: -30, seedPhase: 5.6 },
  { xFraction: 0.58, yFraction: 0.91, vx: 30, vy: -27, seedPhase: 2.4 },
  { xFraction: 0.6, yFraction: 0.05, vx: -30, vy: 24, seedPhase: 0.9 },
  { xFraction: 0.34, yFraction: 0.92, vx: 28, vy: -26, seedPhase: 3.8 },
  { xFraction: 0.03, yFraction: 0.48, vx: 30, vy: 27, seedPhase: 1.2 },
  { xFraction: 0.92, yFraction: 0.5, vx: -29, vy: -25, seedPhase: 5.0 },
];

export const ROAMING_PHYSICS_CONFIG = {
  viewportMarginPx: 14,
  bookBufferPx: 16,
  pillGapPx: 10,
  minSpeedPxSec: 26,
  maxSpeedPxSec: 44,
  dragThresholdPx: 5,
} as const;
