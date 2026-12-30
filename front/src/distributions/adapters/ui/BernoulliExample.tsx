import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { useState } from 'react'
import { bernoulli, noTrials, runTrials } from '../../domain/bernoulli'
import { BernoulliChart } from './BernoulliChart'

const fixed = (value: number) => value.toFixed(2)

export function BernoulliExample() {
  const [p, setP] = useState(0.5)
  const [trials, setTrials] = useState(noTrials)
  const { mean, variance } = bernoulli(p)
  const observed = trials.total > 0 ? trials.successes / trials.total : undefined
  const run = (count: number) => setTrials((current) => runTrials(current, p, count))

  return (
    <div className="flex flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Bernoulli distribution</h2>
        <p className="max-w-2xl">
          One trial with two outcomes, like a coin that may be unfair: 1 (success) with probability p, or 0 (failure) with probability 1 − p.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label id="bernoulli-p-label">Probability of success (p = {fixed(p)})</Label>
        <Slider
          className="min-h-11"
          min={0}
          max={1}
          step={0.05}
          value={[p]}
          onValueChange={([value]) => {
            // Old trials were drawn with another p, so they no longer compare.
            setP(value)
            setTrials(noTrials)
          }}
          aria-labelledby="bernoulli-p-label"
          aria-describedby="bernoulli-p-hint"
        />
        <span id="bernoulli-p-hint" className="text-xs text-muted-foreground">
          Changing p clears the trials.
        </span>
      </div>

      <BernoulliChart p={p} observed={observed} />

      <dl className="flex flex-wrap gap-8 text-sm">
        <div>
          <dt className="text-muted-foreground">Mean, p</dt>
          <dd className="text-xl font-bold tabular-nums">{fixed(mean)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Variance, p(1 − p)</dt>
          <dd className="text-xl font-bold tabular-nums">{variance.toFixed(4)}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-2">
        <Button type="button" className="h-11" onClick={() => run(1)}>
          Run 1 trial
        </Button>
        <Button type="button" variant="outline" className="h-11" onClick={() => run(100)}>
          Run 100 trials
        </Button>
        <Button type="button" variant="ghost" className="h-11" disabled={trials.total === 0} onClick={() => setTrials(noTrials)}>
          Reset
        </Button>
      </div>

      <p role="status" className="text-sm">
        {trials.total === 0
          ? 'No trials yet. Run one to see an outcome.'
          : `Last outcome: ${trials.last} (${trials.last === 1 ? 'success' : 'failure'}). ${trials.successes} ${trials.successes === 1 ? 'success' : 'successes'} in ${trials.total} ${trials.total === 1 ? 'trial' : 'trials'}.`}
      </p>
    </div>
  )
}
