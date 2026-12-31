/** Combinations: the ways to choose k of the items 1 to n, where the order does not matter. */

/** One random choice of k items, in increasing order. `random` returns a number in [0, 1). */
export function randomCombination(n: number, k: number, random: () => number = Math.random): number[] {
  const items = Array.from({ length: n }, (_, index) => index + 1)
  // Each position takes one of the items not taken yet, so every combination is equally likely.
  for (let i = 0; i < k; i++) {
    const j = i + Math.floor(random() * (n - i))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items.slice(0, k).sort((a, b) => a - b)
}

/** Every combination, in dictionary order. */
export function allCombinations(n: number, k: number, first = 1): number[][] {
  if (k === 0) return [[]]
  const result: number[][] = []
  for (let item = first; item <= n - k + 1; item++) {
    for (const rest of allCombinations(n, k - 1, item + 1)) result.push([item, ...rest])
  }
  return result
}
