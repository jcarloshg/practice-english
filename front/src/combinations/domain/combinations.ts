/** Combinations: the ways to choose k of the items 1 to n, where the order does not matter. */

/** Every combination, in dictionary order. */
export function allCombinations(n: number, k: number, first = 1): number[][] {
  if (k === 0) return [[]]
  const result: number[][] = []
  for (let item = first; item <= n - k + 1; item++) {
    for (const rest of allCombinations(n, k - 1, item + 1)) result.push([item, ...rest])
  }
  return result
}
