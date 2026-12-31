/** Bernoulli(p): one trial with outcome 1 (success, probability p) or 0 (failure, probability 1 - p). */
export function bernoulli(p: number) {
  const variance = p * (1 - p)
  // At p = 0.5 every value in [0, 1] is a median; 0.5 is the usual choice.
  const median = p < 0.5 ? 0 : p > 0.5 ? 1 : 0.5
  return { failure: 1 - p, success: p, mean: p, median, variance, std: Math.sqrt(variance) }
}

export interface Trials {
  total: number
  successes: number
  last?: 0 | 1
  /** Every outcome, oldest first. */
  outcomes: ReadonlyArray<0 | 1>
}

export const noTrials: Trials = { total: 0, successes: 0, outcomes: [] }

/** Adds `count` random trials. `random` returns a number in [0, 1). */
export function runTrials(trials: Trials, p: number, count: number, random: () => number = Math.random): Trials {
  let { successes, last } = trials
  const outcomes = [...trials.outcomes]
  for (let i = 0; i < count; i++) {
    last = random() < p ? 1 : 0
    successes += last
    outcomes.push(last)
  }
  return { total: trials.total + count, successes, last, outcomes }
}

/** The trials that a list of outcomes adds up to. */
export function fromOutcomes(outcomes: ReadonlyArray<0 | 1>): Trials {
  const successes = outcomes.reduce<number>((sum, outcome) => sum + outcome, 0)
  return { total: outcomes.length, successes, last: outcomes.at(-1), outcomes }
}
