import { short } from './format'

const formulas = [
  ['Mean', 'μ = p'],
  ['Median', '0 if p < 0.5; 0.5 if p = 0.5 (any value from 0 to 1 counts); 1 if p > 0.5'],
  ['Variance', 'σ² = p · (1 − p)'],
  ['Standard deviation (std)', 'σ = √(p · (1 − p))'],
  ['Observed probability of success', 'successes ÷ number of tries'],
  ['Observed probability of failure', '1 − observed probability of success'],
]

export function BernoulliFormulas({ p }: { p: number }) {
  const [P, Q] = [short(p), short(1 - p)]

  return (
    <section aria-labelledby="bernoulli-formulas" className="flex flex-col gap-4">
      <h2 id="bernoulli-formulas" className="text-xl font-bold">
        Formulas used
      </h2>
      <div className="flex flex-col gap-2">
        <h3 className="text-base font-bold">Bernoulli formula</h3>
        <p className="text-xl tabular-nums">P(X = x) = pˣ · (1 − p)¹⁻ˣ</p>
        <p>x is the outcome: 1 (success) or 0 (failure). p is the probability of success.</p>
        <ul className="flex flex-col gap-1 tabular-nums">
          <li>{`Success: P(X = 1) = ${P}¹ · ${Q}⁰ = ${P}`}</li>
          <li>{`Failure: P(X = 0) = ${P}⁰ · ${Q}¹ = ${Q}`}</li>
        </ul>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2">
        {formulas.map(([name, formula]) => (
          <div key={name} className="flex flex-col gap-1">
            <dt className="text-sm text-muted-foreground">{name}</dt>
            <dd className="text-base tabular-nums">{formula}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
