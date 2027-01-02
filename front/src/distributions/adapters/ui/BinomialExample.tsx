import { ChartColumnBig, ListChecks, ListOrdered, Settings2, Sigma, Table2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { binomial, runExperiment } from '../../domain/binomial'
import { Beat } from './Beat'
import { BinomialChart, type Point } from './BinomialChart'
import { BinomialSteps } from './BinomialSteps'
import { ExperimentsTable } from './ExperimentsTable'
import { short, tiny } from './format'
import { NumberField } from './NumberField'
import { CleanButton } from './CleanButton'
import { RunBar } from './RunBar'
import { Section } from './Section'
import { useSteps } from './useSteps'

const MAX_N = 1000
const MAX_EXPERIMENTS = 10000

const inRange = (text: string, min: number, max: number) => text.trim() !== '' && Number(text) >= min && Number(text) <= max
const whole = (text: string, min: number, max: number) => inRange(text, min, max) && Number.isInteger(Number(text))

export function BinomialExample() {
  // The example: of 100 visitors, each one buys with probability 0.1. How many buy?
  const [n, setN] = useState(100)
  const [p, setP] = useState(0.1)
  const [nText, setNText] = useState('100')
  const [pText, setPText] = useState('0.1')
  const [kText, setKText] = useState('10')
  const [countText, setCountText] = useState('100')

  const steps = useSteps(() => runExperiment(n, p))
  const { history, running } = steps
  const experiments = history.length
  const latest = history.at(-1)

  const nValid = whole(nText, 1, MAX_N)
  const pValid = inRange(pText, 0, 1)
  const kValid = whole(kText, 0, n)
  const countValid = whole(countText, 1, MAX_EXPERIMENTS)
  const count = Number(countText)
  // While the field is not valid, the page keeps using the nearest usable k.
  const k = kValid ? Number(kText) : Math.min(n, Math.max(0, Math.round(Number(kText)) || 0))

  const { probabilities, mean, median, variance, std } = useMemo(() => binomial(n, p), [n, p])
  const probability = probabilities[k]
  const matches = history.filter((successes) => successes === k).length

  // Summed from each side, so that a very small tail keeps its size. Rounding can pass 1 by a hair.
  const total = (values: number[]) => Math.min(1, values.reduce((sum, value) => sum + value, 0))
  const atMost = total(probabilities.slice(0, k + 1))
  const atLeast = total(probabilities.slice(k))
  const other = total([...probabilities.slice(0, k), ...probabilities.slice(k + 1)])
  const difference = experiments > 0 ? matches / experiments - probability : 0

  // The chart shows four standard deviations around the mean, plus anything observed or studied outside them.
  const times = new Map<number, number>()
  for (const successes of history) times.set(successes, (times.get(successes) ?? 0) + 1)
  const shown = [...times.keys(), k]
  const from = Math.max(0, shown.reduce((low, value) => Math.min(low, value), Math.floor(mean - 4 * std)))
  const to = Math.min(n, shown.reduce((high, value) => Math.max(high, value), Math.ceil(mean + 4 * std)))
  const points: Point[] = Array.from({ length: to - from + 1 }, (_, index) => ({
    k: from + index,
    theory: probabilities[from + index],
    observed: experiments > 0 ? (times.get(from + index) ?? 0) / experiments : undefined,
  }))

  // Old experiments were drawn with other values, so they no longer compare.
  const change = (text: string, setText: (text: string) => void, valid: boolean, current: number, set: (value: number) => void) => {
    setText(text)
    if (valid && Number(text) !== current) {
      set(Number(text))
      steps.clear()
    }
  }

  const [P, Q] = [short(p), short(1 - p)]
  const formulas = [
    { name: 'Binomial distribution', formula: 'P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ', values: `P(X = ${k}) = ${tiny(probability)}` },
    { name: 'Mean', formula: 'μ = n · p', values: `${n} · ${P} = ${short(mean)}` },
    { name: 'Median', formula: 'first k with P(X ≤ k) ≥ 0.5', values: `median = ${median}` },
    { name: 'Variance', formula: 'σ² = n · p · (1 − p)', values: `${n} · ${P} · ${Q} = ${short(variance)}` },
    { name: 'Std', formula: 'σ = √σ²', values: `√${short(variance)} = ${short(std)}` },
  ]

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        noValidate
        id="binomial-form"
        className="contents"
        onSubmit={(event) => {
          event.preventDefault()
          if (nValid && pValid && countValid && !running) steps.run(count)
        }}
      >
        <Section title="Set up and run" icon={Settings2} className="lg:col-span-4">
          <NumberField id="binomial-n" label="Trials per experiment (n)" value={nText} valid={nValid} hint={`Visitors, from 1 to ${MAX_N}.`} error={`Enter a whole number from 1 to ${MAX_N}. Still using n = ${n}.`} onChange={(text) => change(text, setNText, whole(text, 1, MAX_N), n, setN)} />
          <NumberField id="binomial-p" label="Probability of success (p)" decimal value={pText} valid={pValid} hint="Chance that one visitor buys, from 0 to 1." error={`Enter a number from 0 to 1. Still using p = ${short(p)}.`} onChange={(text) => change(text, setPText, inRange(text, 0, 1), p, setP)} />
          <NumberField id="binomial-k" label="Successes to study (k)" value={kText} valid={kValid} hint={`Buyers, from 0 to ${n}.`} error={`Enter a whole number from 0 to ${n}. Showing k = ${k}.`} onChange={setKText} />
          <NumberField id="binomial-count" label="Number of experiments" value={countText} valid={countValid} hint={`From 1 to ${MAX_EXPERIMENTS}.`} error={`Enter a whole number from 1 to ${MAX_EXPERIMENTS}.`} onChange={setCountText} />
          <CleanButton steps={steps} empty={experiments === 0} noun="experiments" />
          <p role="status" aria-live={running ? 'off' : 'polite'} className={experiments > 0 ? 'sr-only' : 'text-base text-muted-foreground'}>
            {experiments === 0 ? 'No experiments yet. Run some to compare them with the theory.' : `Latest experiment: ${latest} of ${n} succeeded. ${experiments} ${experiments === 1 ? 'experiment' : 'experiments'} so far.`}
          </p>
        </Section>
      </form>

      <Section title="Probability of each outcome" icon={ChartColumnBig} className="lg:col-span-8">
        <BinomialChart points={points} latest={latest} experiments={experiments} summary={`Probability of 0 to ${n} successes. Mean ${short(mean)}. Probability of exactly ${k}: ${tiny(probability)}${experiments === 0 ? '' : `, observed ${short(matches / experiments)}`}.`} />
      </Section>

      <Section title="Step by step" icon={ListChecks} className="lg:col-span-12">
        <BinomialSteps n={n} k={k} p={p} probability={probability} />
      </Section>

      <Section title="Outcomes" icon={Table2} className="lg:col-span-12">
        <Table className="min-w-240 table-fixed text-base [&_td]:px-2 [&_td]:whitespace-normal [&_th]:px-2 [&_th]:whitespace-normal [&_tr>*:first-child]:pl-0">
          <TableCaption className="sr-only">Probability of exactly, at most, at least and other than k successes, and the simulation results</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Outcome</TableHead>
              <TableHead scope="col">Binomial distribution</TableHead>
              <TableHead scope="col">At most k</TableHead>
              <TableHead scope="col">At least k</TableHead>
              <TableHead scope="col">Not k</TableHead>
              <TableHead scope="col">Expected count (experiments · P)</TableHead>
              <TableHead scope="col">Count</TableHead>
              <TableHead scope="col">Observed (count / experiments)</TableHead>
              <TableHead scope="col">Difference (observed − theory)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableHead scope="row">{`Exactly ${k} of ${n} (X = ${k})`}</TableHead>
              <TableCell className="tabular-nums">
                <Beat>{`P(X = ${k}) = ${tiny(probability)}`}</Beat>
              </TableCell>
              <TableCell className="tabular-nums">
                <Beat>{`P(X ≤ ${k}) = ${tiny(atMost)}`}</Beat>
              </TableCell>
              <TableCell className="tabular-nums">
                <Beat>{`P(X ≥ ${k}) = ${tiny(atLeast)}`}</Beat>
              </TableCell>
              <TableCell className="tabular-nums">
                <Beat>{`P(X ≠ ${k}) = ${tiny(other)}`}</Beat>
              </TableCell>
              <TableCell className="tabular-nums">
                <Beat>{experiments === 0 ? '—' : tiny(experiments * probability)}</Beat>
              </TableCell>
              <TableCell className="tabular-nums">
                <Beat>{experiments === 0 ? '—' : matches}</Beat>
              </TableCell>
              <TableCell className="tabular-nums">
                <Beat>{experiments === 0 ? '—' : `${matches} / ${experiments} = ${short(matches / experiments)}`}</Beat>
              </TableCell>
              <TableCell className="tabular-nums">
                <Beat>{experiments === 0 ? '—' : `${difference > 0 ? '+' : ''}${tiny(difference)}`}</Beat>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Section>
      <Section title="All experiments" icon={ListOrdered} className="lg:col-span-12">
        <ExperimentsTable history={history} n={n} k={k} probabilities={probabilities} mean={mean} />
      </Section>

      <Section title="Formulas" icon={Sigma} className="lg:col-span-12">
        <dl aria-label="Formulas with values" className="grid grid-cols-1 gap-6 text-base sm:grid-cols-2 xl:grid-cols-5">
          {formulas.map(({ name, formula, values }) => (
            <div key={name} className="flex flex-col gap-1">
              <dt className="font-bold">{name}</dt>
              <dd className="text-muted-foreground">{formula}</dd>
              <dd className="tabular-nums">
                <Beat>{values}</Beat>
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <RunBar form="binomial-form" steps={steps} empty={experiments === 0} canStep={nValid && pValid} canRun={nValid && pValid && countValid} count={count} className="lg:col-span-12" />
    </div>
  )
}
