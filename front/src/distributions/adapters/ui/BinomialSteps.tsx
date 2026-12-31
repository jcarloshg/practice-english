import { choose } from '../../domain/binomial'
import { short, superscript, tiny } from './format'
import { StepList } from './StepList'

/** `from · (from − 1) · … · to`, cut in the middle when it is long. */
function product(from: number, to: number) {
  const length = from - to + 1
  const factors = Array.from({ length }, (_, index) => from - index)
  return length > 5 ? `${factors.slice(0, 3).join(' · ')} · … · ${to}` : factors.join(' · ')
}

/** P(X = k) worked out one step at a time. */
export function BinomialSteps({ n, k, p, probability }: { n: number; k: number; p: number; probability: number }) {
  const [P, Q] = [short(p), short(1 - p)]
  const [power, rest] = [superscript(k), superscript(n - k)]
  // C(n, k) = C(n, n − k), so the shorter product is enough.
  const m = Math.min(k, n - k)
  const ways = tiny(choose(n, k))
  const combinations = m === 0 ? [`C(${n}, ${k}) = 1`] : [`C(${n}, ${k}) = ${n}! / (${k}! · ${n - k}!)`, `= (${product(n, n - m + 1)}) / (${product(m, 1)})`, `= ${ways}`]

  const steps = [
    { title: 'Write the values', lines: [`n = ${n} trials`, `k = ${k} successes`, `p = ${P}, so 1 − p = ${Q}`] },
    { title: 'Count the combinations', lines: ['C(n, k) = n! / (k! · (n − k)!)', ...combinations] },
    { title: 'Probability of the successes', lines: [`pᵏ = ${P}${power}`, `= ${tiny(p ** k)}`] },
    { title: 'Probability of the failures', lines: [`(1 − p)ⁿ⁻ᵏ = ${Q}${rest}`, `= ${tiny((1 - p) ** (n - k))}`] },
    { title: 'Multiply', lines: ['P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ', `= ${ways} · ${tiny(p ** k)} · ${tiny((1 - p) ** (n - k))}`, `P(X = ${k}) = ${tiny(probability)}`] },
  ]

  return <StepList steps={steps} className="xl:grid-cols-5" />
}
