/** Bernoulli(p): one trial with outcome 1 (success, probability p) or 0 (failure, probability 1 - p). */
export function bernoulli(p: number) {
  const variance = p * (1 - p)
  // At p = 0.5 every value in [0, 1] is a median; 0.5 is the usual choice.
  const median = p < 0.5 ? 0 : p > 0.5 ? 1 : 0.5
  return { failure: 1 - p, success: p, mean: p, median, variance, std: Math.sqrt(variance) }
}

export interface Trial {
  outcome: 0 | 1
  /** The random number in [0, 1) behind the outcome: below p is a success. */
  draw: number
}

export interface Trials {
  total: number
  successes: number
  last?: 0 | 1
  /** Every trial, oldest first. */
  history: ReadonlyArray<Trial>
}

export const noTrials: Trials = { total: 0, successes: 0, history: [] }

/** Adds `count` random trials. `random` returns a number in [0, 1). */
export function runTrials(trials: Trials, p: number, count: number, random: () => number = Math.random): Trials {
  let { successes, last } = trials
  const history = [...trials.history]
  for (let i = 0; i < count; i++) {
    const draw = random()
    last = draw < p ? 1 : 0
    successes += last
    history.push({ outcome: last, draw })
  }
  return { total: trials.total + count, successes, last, history }
}

/** The trials that a list of single trials adds up to. */
export function fromHistory(history: ReadonlyArray<Trial>): Trials {
  const successes = history.reduce((sum, trial) => sum + trial.outcome, 0)
  return { total: history.length, successes, last: history.at(-1)?.outcome, history }
}
