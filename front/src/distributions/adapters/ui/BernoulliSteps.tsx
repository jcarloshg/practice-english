import { short } from './format'
import { StepList } from './StepList'

/** P(X = 1) and P(X = 0) worked out one step at a time. */
export function BernoulliSteps({ p }: { p: number }) {
  const [P, Q] = [short(p), short(1 - p)]

  const steps = [
    { title: 'Write the values', lines: [`p &= ${P}`, `1 - p &= ${Q}`, `x &\\in \\{0, 1\\}`] },
    { title: 'Success, x = 1', lines: [`P(X = 1) &= p^{1} (1 - p)^{0}`, `&= ${P}^{1} \\cdot ${Q}^{0}`, `&= ${P} \\cdot 1`], result: `P(X = 1) = ${P}` },
    { title: 'Failure, x = 0', lines: [`P(X = 0) &= p^{0} (1 - p)^{1}`, `&= ${P}^{0} \\cdot ${Q}^{1}`, `&= 1 \\cdot ${Q}`], result: `P(X = 0) = ${Q}` },
    { title: 'Check the total', lines: [`&P(X = 1) + P(X = 0)`, `&= ${P} + ${Q}`], result: `${P} + ${Q} = 1` },
  ]

  return <StepList steps={steps} className="xl:grid-cols-4" />
}
