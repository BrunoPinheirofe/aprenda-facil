export interface SM2State {
  easeFactor: number;
  interval: number; // in days
  repetitions: number;
}

export interface SM2Result extends SM2State {
  dueAt: Date;
}

/**
 * Standard SM-2 spaced repetition update.
 * quality: 0 (blackout) .. 5 (perfect recall)
 */
export function calculateSM2(
  state: SM2State,
  quality: number,
  now: Date = new Date()
): SM2Result {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  let { easeFactor, interval, repetitions } = state;

  if (q < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    Number((easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2))
  );

  const dueAt = new Date(now.getTime() + interval * 24 * 60 * 60 * 1000);

  return {
    easeFactor,
    interval,
    repetitions,
    dueAt,
  };
}
