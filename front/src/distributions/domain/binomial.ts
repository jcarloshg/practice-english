/** Binomial(n, p): the number of successes in n independent trials, each a success with probability p. */

/** P(X = k) for every k from 0 to n. Worked in logarithms, so a large n does not overflow. */
export function binomialProbabilities(n: number, p: number): number[] {
  if (p === 0 || p === 1) return Array.from({ length: n + 1 }, (_, k) => (k === (p === 0 ? 0 : n) ? 1 : 0))
  let logChoose = 0
  return Array.from({ length: n + 1 }, (_, k) => {
    if (k > 0) logChoose += Math.log((n - k + 1) / k)
    return Math.exp(logChoose + k * Math.log(p) + (n - k) * Math.log(1 - p))
  })
}

/** Ways to choose k of n. */
export function choose(n: number, k: number) {
  let result = 1
  for (let i = 1; i <= Math.min(k, n - k); i++) result = (result * (n - i + 1)) / i
  return Math.round(result)
}

export function binomial(n: number, p: number) {
  const probabilities = binomialProbabilities(n, p)
  // The median is the first k whose cumulative probability reaches one half.
  let cumulative = 0
  const median = probabilities.findIndex((probability) => (cumulative += probability) >= 0.5 - 1e-9)
  const variance = n * p * (1 - p)
  return { probabilities, mean: n * p, median, variance, std: Math.sqrt(variance) }
}

/** P(X ≤ k) and P(X ≥ k), each summed from its own side so that a very small tail keeps its size. */
export function tails(probabilities: ReadonlyArray<number>, k: number) {
  // Rounding can pass 1 by a hair.
  const total = (values: ReadonlyArray<number>) => Math.min(1, values.reduce((sum, value) => sum + value, 0))
  return { atMost: total(probabilities.slice(0, k + 1)), atLeast: total(probabilities.slice(k)) }
}
