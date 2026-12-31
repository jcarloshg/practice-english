import { bernoulli } from '../../domain/bernoulli'
import { Beat } from './Beat'
import { short } from './format'

/** The formulas worked out with the p of the table. */
export function BernoulliValues({ p }: { p: number }) {
  const { failure, mean, median, variance, std } = bernoulli(p)

  const items = [
    { name: 'Bernoulli distribution', formula: 'P(X = x) = pˣ · (1 − p)¹⁻ˣ', values: `P(X = 1) = ${short(p)}\nP(X = 0) = ${short(failure)}` },
    { name: 'Mean', formula: 'μ = p', values: `μ = ${short(mean)}` },
    { name: 'Median', formula: '0 if p < 0.5, 0.5 if p = 0.5, 1 if p > 0.5', values: `p = ${short(p)}, median = ${short(median)}` },
    { name: 'Variance', formula: 'σ² = p · (1 − p)', values: `${short(p)} · ${short(failure)} = ${short(variance)}` },
    { name: 'Std', formula: 'σ = √σ²', values: `√${short(variance)} = ${short(std)}` },
  ]

  return (
    <dl aria-label="Formulas with values" className="grid grid-cols-2 gap-6 text-base md:grid-cols-3 xl:grid-cols-5">
      {items.map(({ name, formula, values }) => (
        <div key={name} className="flex flex-col gap-1">
          <dt className="font-bold">{name}</dt>
          <dd className="text-muted-foreground">{formula}</dd>
          <dd className="tabular-nums">
            <Beat>{values}</Beat>
          </dd>
        </div>
      ))}
    </dl>
  )
}
