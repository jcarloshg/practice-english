import { BookOpen, ChartColumnBig, ListChecks, ListOrdered, Settings2, } from 'lucide-react'
import { useMemo, useState } from 'react'
import { binomial, choose, tails } from '../../domain/binomial'
import { BinomialChart, type Point } from './BinomialChart'
import { BinomialFormulaReference } from './BinomialFormulaReference'
import { BinomialSteps } from './BinomialSteps'
import { short, tiny } from './format'
import { NumberField } from './NumberField'
import { RunBar } from './RunBar'
import { Section } from './Section'
import { Tex } from './Tex'
import { texNumber } from './texFormat'
import { useWalk } from './useWalk'
import { ValuesTable } from './ValuesTable'

const MAX_N = 1000

const inRange = (text: string, min: number, max: number) => text.trim() !== '' && Number(text) >= min && Number(text) <= max
const whole = (text: string, min: number, max: number) => inRange(text, min, max) && Number.isInteger(Number(text))

export function BinomialExample() {
  // The example: of 30 visitors, each one buys with probability 0.75. How many buy?
  const [n, setN] = useState(30)
  const [p, setP] = useState(0.75)
  const [nText, setNText] = useState('30')
  const [pText, setPText] = useState('0.75')
  const [kText, setKText] = useState('5')

  const nValid = whole(nText, 1, MAX_N)
  const pValid = inRange(pText, 0, 1)
  const kValid = whole(kText, 0, n)
  const { probabilities, mean } = useMemo(() => binomial(n, p), [n, p])
  // The run covers every k from 0 to n. The chart, the table and the steps follow the current value.
  const walk = useWalk(n, 5)
  const { current, running } = walk
  // A selected row takes over the page until the walk moves again.
  const [selected, setSelected] = useState<number>()
  const viewed = selected !== undefined && selected <= current ? selected : current
  const select = (value: number) => {
    walk.pause()
    setSelected(value)
  }
  /** Runs a control of the walk, which goes back to showing where it is. */
  const move = (action: () => void) => () => {
    setSelected(undefined)
    action()
  }
  const probability = probabilities[viewed]
  const points: Point[] = probabilities.map((theory, value) => ({ k: value, theory }))
  const canRun = nValid && pValid
  const shown = `P(X = ${viewed}) = ${tiny(probability)}`
  // The formula, then the same with this set up's numbers, then the result.
  const formula = `\\begin{aligned} P(X = k) &= \\binom{n}{k} p^{k} (1-p)^{n-k} \\\\[4pt] P(X = ${viewed}) &= \\binom{${n}}{${viewed}} \\, ${short(p)}^{${viewed}} \\, ${short(1 - p)}^{${n - viewed}} \\\\[4pt] &= ${texNumber(choose(n, viewed))} \\cdot ${texNumber(p ** viewed)} \\cdot ${texNumber((1 - p) ** (n - viewed))} \\\\[4pt] &= ${texNumber(probability)} \\end{aligned}`

  // New values make other probabilities: the run stops, and the page recalculates where it is.
  const change = (text: string, setText: (text: string) => void, valid: boolean, current: number, set: (value: number) => void) => {
    setText(text)
    if (valid && Number(text) !== current) {
      set(Number(text))
      move(walk.pause)()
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
          if (canRun && !running) move(walk.run)()
        }}
      >
        <Section title="Set up and run" icon={Settings2} className="lg:col-span-12 xl:col-span-5">
          {/* Beside the chart on wide screens, so the fields stack there; between sm and xl they share a row. */}
          <div className="flex flex-col items-start gap-6 sm:flex-row xl:flex-col">
            <NumberField id="binomial-n" label="Trials per experiment (n)" value={nText} valid={nValid} hint={`Visitors, from 1 to ${MAX_N}.`} error={`Enter a whole number from 1 to ${MAX_N}. Still using n = ${n}.`} onChange={(text) => change(text, setNText, whole(text, 1, MAX_N), n, setN)} />
            <NumberField id="binomial-p" label="Probability of success (p)" decimal value={pText} valid={pValid} hint="Chance that one visitor buys, from 0 to 1." error={`Enter a number from 0 to 1. Still using p = ${short(p)}.`} onChange={(text) => change(text, setPText, inRange(text, 0, 1), p, setP)} />
            <NumberField id="binomial-k" label="Successes to show (k)" value={kText} valid={kValid} hint={`Buyers, from 0 to ${n}. Run covers every k up to ${n}.`} error={`Enter a whole number from 0 to ${n}. Still showing k = ${viewed}.`} onChange={(text) => {
                setKText(text)
                if (whole(text, 0, n)) move(() => walk.goTo(Number(text)))()
              }} />
          </div>
          {/* Not shown, as the formula below says it: screen readers still hear each change. */}
          <p role="status" aria-live={running ? 'off' : 'polite'} className="sr-only">
            Showing k = {viewed} of {n}: {shown}
          </p>
          {/* A formula wider than the card scrolls inside it. */}
          <div className="overflow-x-auto overflow-y-hidden">
            <Tex>{formula}</Tex>
          </div>
        </Section>
      </form>

      <Section title="Probability of each outcome" icon={ChartColumnBig} className="lg:col-span-12 xl:col-span-7">
        <BinomialChart points={points} current={viewed} summary={`Probability of 0 to ${n} successes. Mean ${short(mean)}. Current: ${shown}.`} />
      </Section>

      <Section title="All values of k" icon={ListOrdered} className="lg:col-span-12">
        <ValuesTable current={current} selected={viewed} onSelect={select} n={n} probabilities={probabilities} mean={mean} />
      </Section>

      <Section title="Step by step" icon={ListChecks} className="lg:col-span-12">
        <BinomialSteps n={n} k={viewed} p={p} probability={probability} mean={mean} {...tails(probabilities, viewed)} probabilities={probabilities} />
      </Section>

      <Section title="Formulas used" icon={BookOpen} className="lg:col-span-12">
        <BinomialFormulaReference />
      </Section>

      <RunBar
        form="binomial-form"
        running={running}
        canRun={canRun}
        canPrev={current > 0}
        canNext={canRun && current < n}
        onPause={walk.pause}
        onPrev={move(walk.prev)}
        onNext={move(walk.next)}
        onRunInstantly={move(walk.runInstantly)}
        className="lg:col-span-12"
      />
    </div>
  )
}
