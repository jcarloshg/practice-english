/** Bernoulli(p): one trial with outcome 1 (success, probability p) or 0 (failure, probability 1 - p). */
export function bernoulli(p: number) {
  return { failure: 1 - p, success: p, mean: p, variance: p * (1 - p) }
}

export interface Trials {
  total: number
  successes: number
  last?: 0 | 1
}

export const noTrials: Trials = { total: 0, successes: 0 }

/** Adds `count` random trials. `random` returns a number in [0, 1). */
export function runTrials(trials: Trials, p: number, count: number, random: () => number = Math.random): Trials {
  let { successes, last } = trials
  for (let i = 0; i < count; i++) {
    last = random() < p ? 1 : 0
    successes += last
  }
  return { total: trials.total + count, successes, last }
}
