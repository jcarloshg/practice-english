import { short } from './format'
import { StepList } from './StepList'

/** P(X = 1) and P(X = 0) worked out one step at a time. */
export function BernoulliSteps({ p }: { p: number }) {
  const [P, Q] = [short(p), short(1 - p)]

  const general = `P(X = x) &= p^{x} (1 - p)^{1 - x}`
  const steps = [
    {
      title: 'Write the values',
      lines: [
        `&\\text{One trial with two outcomes}`,
        `x &= 1 \\text{ (success)}, \\quad x = 0 \\text{ (failure)}`,
        `&\\text{Chance of success}`,
        `p &= ${P}`,
        `&\\text{Chance of failure: what is left of 1}`,
        `1 - p &= 1 - ${P}`,
        `1 - p &= ${Q}`,
      ],
    },
    {
      title: 'Success, x = 1',
      lines: [
        `&\\text{Start with the formula}`,
        general,
        `&\\text{Put 1 in place of } x`,
        `P(X = 1) &= p^{1} (1 - p)^{1 - 1}`,
        `&= p^{1} (1 - p)^{0}`,
        `&\\text{Put in } p = ${P}`,
        `&= ${P}^{1} \\cdot ${Q}^{0}`,
        `&\\text{Power 1 keeps the number, power 0 gives 1}`,
        `&= ${P} \\cdot 1`,
      ],
      result: `P(X = 1) = ${P}`,
    },
    {
      title: 'Failure, x = 0',
      lines: [
        `&\\text{Start with the formula}`,
        general,
        `&\\text{Put 0 in place of } x`,
        `P(X = 0) &= p^{0} (1 - p)^{1 - 0}`,
        `&= p^{0} (1 - p)^{1}`,
        `&\\text{Put in } p = ${P}`,
        `&= ${P}^{0} \\cdot ${Q}^{1}`,
        `&\\text{Power 0 gives 1, power 1 keeps the number}`,
        `&= 1 \\cdot ${Q}`,
      ],
      result: `P(X = 0) = ${Q}`,
    },
    {
      title: 'Check the total',
      lines: [`&\\text{A trial always ends in 1 or 0,}`, `&\\text{so the two chances must add to 1}`, `&P(X = 1) + P(X = 0)`, `&= ${P} + ${Q}`, `&= 1`],
      result: `${P} + ${Q} = 1`,
    },
  ]

  return <StepList steps={steps} className="xl:grid-cols-2" />
}
