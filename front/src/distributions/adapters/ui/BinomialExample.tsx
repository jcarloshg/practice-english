import { BookOpen, ChartColumnBig, ListChecks, ListOrdered, Settings2, } from 'lucide-react'
import { useMemo, useState } from 'react'
import { binomial } from '../../domain/binomial'
import { BinomialChart, type Point } from './BinomialChart'
import { BinomialFormulaReference } from './BinomialFormulaReference'
import { BinomialSteps } from './BinomialSteps'
import { short, tiny } from './format'
import { NumberField } from './NumberField'
import { RunBar } from './RunBar'
import { Section } from './Section'
import { useWalk } from './useWalk'
import { ValuesTable } from './ValuesTable'

const MAX_N = 1000

const inRange = (text: string, min: number, max: number) => text.trim() !== '' && Number(text) >= min && Number(text) <= max
const whole = (text: string, min: number, max: number) => inRange(text, min, max) && Number.isInteger(Number(text))

export function BinomialExample() {
  // The example: of 100 visitors, each one buys with probability 0.1. How many buy?
  const [n, setN] = useState(100)
  const [p, setP] = useState(0.1)
  const [nText, setNText] = useState('100')
  const [pText, setPText] = useState('0.1')
  const [kText, setKText] = useState('10')

  const nValid = whole(nText, 1, MAX_N)
  const pValid = inRange(pText, 0, 1)
  const kValid = whole(kText, 0, n)
  // While the field is not valid, the page keeps using the nearest usable k.
  const k = kValid ? Number(kText) : Math.min(n, Math.max(0, Math.round(Number(kText)) || 0))

  const { probabilities, mean } = useMemo(() => binomial(n, p), [n, p])
  // The run goes from 0 to k. The chart, the table and the steps follow the current value.
  const walk = useWalk(k)
  const { current, running } = walk
  const probability = probabilities[current]
  const points: Point[] = probabilities.map((theory, value) => ({ k: value, theory }))
  const canRun = nValid && pValid && kValid
  const shown = `P(X = ${current}) = ${tiny(probability)}`

  // New values make other probabilities, so the run starts again.
  const change = (text: string, setText: (text: string) => void, valid: boolean, current: number, set: (value: number) => void) => {
    setText(text)
    if (valid && Number(text) !== current) {
      set(Number(text))
      walk.reset()
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        noValidate
        id="binomial-form"
        className="contents"
        onSubmit={(event) => {
          event.preventDefault()
          if (canRun && !running) walk.run()
        }}
      >
        <Section title="Set up and run" icon={Settings2} className="lg:col-span-12">
          {/* Side by side, now that the card has the whole width. */}
          <div className="flex flex-wrap items-start gap-6">
            <NumberField id="binomial-n" label="Trials per experiment (n)" value={nText} valid={nValid} hint={`Visitors, from 1 to ${MAX_N}.`} error={`Enter a whole number from 1 to ${MAX_N}. Still using n = ${n}.`} onChange={(text) => change(text, setNText, whole(text, 1, MAX_N), n, setN)} />
            <NumberField id="binomial-p" label="Probability of success (p)" decimal value={pText} valid={pValid} hint="Chance that one visitor buys, from 0 to 1." error={`Enter a number from 0 to 1. Still using p = ${short(p)}.`} onChange={(text) => change(text, setPText, inRange(text, 0, 1), p, setP)} />
            <NumberField id="binomial-k" label="Successes to reach (k)" value={kText} valid={kValid} hint={`The run goes from 0 to k. Buyers, from 0 to ${n}.`} error={`Enter a whole number from 0 to ${n}. Showing k = ${k}.`} onChange={setKText} />
          </div>
          <p role="status" aria-live={running ? 'off' : 'polite'} className="text-base text-muted-foreground">
            Showing k = {current} of {k}: {shown}
          </p>
        </Section>
      </form>

      <Section title="Probability of each outcome" icon={ChartColumnBig} className="lg:col-span-12">
        <BinomialChart points={points} current={current} summary={`Probability of 0 to ${n} successes. Mean ${short(mean)}. Current: ${shown}.`} />
      </Section>

      <Section title="All values of k" icon={ListOrdered} className="lg:col-span-12">
        <ValuesTable current={current} n={n} probabilities={probabilities} mean={mean} />
      </Section>

      <Section title="Step by step" icon={ListChecks} className="lg:col-span-12">
        <BinomialSteps n={n} k={current} p={p} probability={probability} />
      </Section>

      <Section title="Formulas used" icon={BookOpen} className="lg:col-span-12">
        <BinomialFormulaReference />
      </Section>

      <RunBar
        form="binomial-form"
        running={running}
        canRun={canRun}
        canPrev={current > 0}
        canNext={canRun && current < k}
        onPause={walk.pause}
        onPrev={walk.prev}
        onNext={walk.next}
        onRunInstantly={walk.runInstantly}
        className="lg:col-span-12"
      />
    </div>
  )
}
