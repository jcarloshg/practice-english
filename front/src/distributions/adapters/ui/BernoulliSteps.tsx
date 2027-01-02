import { bernoulli, type Trials } from '../../domain/bernoulli'
import { short } from './format'
import { StepList } from './StepList'

/** The distribution worked out one step at a time, naming the glossary terms where they apply. */
export function BernoulliSteps({ p, trials }: { p: number; trials: Trials }) {
  const { failure, variance, std, median } = bernoulli(p)
  const [P, Q] = [short(p), short(failure)]
  const { total: n, successes: s } = trials
  const general = `P(X = x) &= p^{x} (1 - p)^{1 - x}`
  const mode = p > 0.5 ? '1' : p < 0.5 ? '0' : '0 \\text{ and } 1'
  const medianReason = p > 0.5 ? 'p > 0.5' : p < 0.5 ? 'p < 0.5' : 'p = 0.5'

  const observed =
    n === 0
      ? [`&\\text{No trials yet. Run some to see numbers here.}`, `\\hat{p} &= \\frac{\\text{successes}}{\\text{trials}}`]
      : [
          `&\\text{\\textbf{Sample}: the trials you ran}`,
          `n &= ${n}`,
          `&\\text{\\textbf{Relative frequency}: share of successes}`,
          `\\hat{p} &= \\frac{${s}}{${n}} = ${short(s / n)}`,
          `&\\text{\\textbf{Sample mean} of the 0s and 1s is the same}`,
          `\\bar{x} &= ${short(s / n)}`,
          ...(n > 1 ? [`&\\text{\\textbf{Sample variance}}`, `s^2 &= \\frac{n}{n-1}\\,\\hat{p}\\,(1 - \\hat{p}) = ${short((s * (n - s)) / (n * (n - 1)))}`] : []),
        ]

  const steps = [
    {
      title: 'Describe the experiment',
      lines: [
        `&\\text{\\textbf{Experiment}: its result is not known before}`,
        `&\\text{\\textbf{Trial}: one run of the experiment}`,
        `&\\text{\\textbf{Outcome}: success or failure}`,
        `&\\text{\\textbf{Sample space}: all the outcomes}`,
        `\\Omega &= \\{\\text{success}, \\text{failure}\\}`,
      ],
    },
    {
      title: 'Write the values',
      lines: [
        `&\\text{\\textbf{Random variable}: a number for each outcome}`,
        `x &= 1 \\text{ (success)}, \\quad x = 0 \\text{ (failure)}`,
        `&\\text{\\textbf{Probability of success}, the \\textbf{parameter}}`,
        `p &= ${P}`,
        `&\\text{Failure is the \\textbf{complement} of success}`,
        `1 - p &= 1 - ${P}`,
        `1 - p &= ${Q}`,
      ],
      result: `X \\sim \\mathrm{Bernoulli}(${P})`,
    },
    {
      title: 'Success, x = 1',
      lines: [
        `&\\text{\\textbf{Probability mass function}}`,
        general,
        `&\\text{\\textbf{Event} } X = 1 \\text{: put 1 in place of } x`,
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
        `&\\text{\\textbf{Probability mass function}}`,
        general,
        `&\\text{\\textbf{Event} } X = 0 \\text{: put 0 in place of } x`,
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
      lines: [
        `&\\text{\\textbf{Mutually exclusive}: never both at once}`,
        `&\\text{So the \\textbf{union} adds the two chances}`,
        `&P(X = 1) + P(X = 0)`,
        `&= ${P} + ${Q}`,
        `&\\text{It covers the whole sample space}`,
        `&= 1`,
      ],
      result: `${P} + ${Q} = 1`,
    },
    {
      title: 'Find the center',
      lines: [
        `&\\text{\\textbf{Expected value}: long-run average}`,
        `\\mu &= \\sum_x x\\,P(X = x)`,
        `&= 1 \\cdot ${P} + 0 \\cdot ${Q} = ${P}`,
        `&\\text{\\textbf{Median}: the middle value, as } ${medianReason}`,
        `\\tilde{x} &= ${short(median)}`,
        `&\\text{\\textbf{Mode}: the most probable value}`,
        `\\text{mode} &= ${mode}`,
      ],
      result: `\\mu = ${P}`,
    },
    {
      title: 'Find the spread',
      lines: [
        `&\\text{\\textbf{Variance}: average squared distance from } \\mu`,
        `\\sigma^2 &= E[(X - \\mu)^2]`,
        `&= (1 - ${P})^2 \\cdot ${P} + (0 - ${P})^2 \\cdot ${Q}`,
        `&\\text{It simplifies to } p\\,(1 - p)`,
        `&= ${P} \\cdot ${Q} = ${short(variance)}`,
        `&\\text{\\textbf{Standard deviation}: its square root}`,
        `\\sigma &= \\sqrt{${short(variance)}} = ${short(std)}`,
      ],
      result: `\\sigma^2 = ${short(variance)}, \\quad \\sigma = ${short(std)}`,
    },
    {
      title: 'Add up to x',
      lines: [
        `&\\text{\\textbf{Cumulative distribution function}}`,
        `F(x) &= P(X \\le x)`,
        `&\\text{Below 0 no value is counted}`,
        `F(x) &= 0, \\quad x < 0`,
        `&\\text{From 0, failure is counted}`,
        `F(x) &= ${Q}, \\quad 0 \\le x < 1`,
        `&\\text{From 1, both are counted}`,
        `F(x) &= 1, \\quad x \\ge 1`,
      ],
    },
    {
      title: 'Simulate a trial',
      lines: [
        `&\\text{\\textbf{Uniform} random number between 0 and 1}`,
        `U &\\sim \\mathrm{Uniform}(0, 1)`,
        `&\\text{Below } p \\text{ is a success}`,
        `X &= 1 \\text{ if } U < ${P}`,
        `&\\text{Otherwise it is a failure}`,
        `X &= 0 \\text{ if } U \\ge ${P}`,
        `&\\text{\\textbf{Independence}: no trial affects another}`,
      ],
    },
    {
      title: 'Compare with your trials',
      lines: [
        ...observed,
        `&\\text{\\textbf{Statistic}: } \\hat{p} \\text{ estimates } p = ${P}`,
        `&\\text{\\textbf{Law of large numbers}: more trials}`,
        `&\\text{tend to bring } \\hat{p} \\text{ closer to } p`,
      ],
    },
  ]

  return <StepList steps={steps} className="xl:grid-cols-2" />
}
