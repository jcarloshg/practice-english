import { choose } from '../../domain/binomial'
import { short } from './format'
import { StepList } from './StepList'
import { texNumber, texProduct } from './texFormat'

/** P(X = k) worked out one step at a time. */
export function BinomialSteps({ n, k, p, probability }: { n: number; k: number; p: number; probability: number }) {
  const [P, Q] = [short(p), short(1 - p)]
  // C(n, k) = C(n, n − k), so the shorter product is enough.
  const m = Math.min(k, n - k)
  const ways = texNumber(choose(n, k))
  const successes = texNumber(p ** k)
  const failures = texNumber((1 - p) ** (n - k))

  const steps = [
    { title: 'Write the values', lines: [`n &= ${n}`, `k &= ${k}`, `p &= ${P}`, `1 - p &= ${Q}`] },
    {
      title: 'Count the combinations',
      lines: [`\\binom{n}{k} &= \\frac{n!}{k!\\,(n-k)!}`, `\\binom{${n}}{${k}} &= \\frac{${n}!}{${k}!\\;${n - k}!}`, ...(m === 0 ? [] : [`&= \\frac{${texProduct(n, n - m + 1)}}{${texProduct(m, 1)}}`])],
      result: `\\binom{${n}}{${k}} = ${ways}`,
    },
    { title: 'Probability of the successes', lines: [`p^{k} &= ${P}^{${k}}`], result: `p^{k} = ${successes}` },
    { title: 'Probability of the failures', lines: [`(1-p)^{n-k} &= ${Q}^{${n - k}}`], result: `(1-p)^{n-k} = ${failures}` },
    { title: 'Multiply', lines: [`P(X = k) &= \\binom{n}{k} p^{k} (1-p)^{n-k}`, `&= ${ways}`, `&\\quad \\cdot ${successes}`, `&\\quad \\cdot ${failures}`], result: `P(X = ${k}) = ${texNumber(probability)}` },
  ]

  return <StepList steps={steps} className="xl:grid-cols-3" />
}
