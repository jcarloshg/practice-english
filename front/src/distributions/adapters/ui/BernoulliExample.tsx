import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ChartColumnBig, ListChecks, ListOrdered, Settings2, Sigma, Table2, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { fromHistory, noTrials, runTrials, type Trial } from '../../domain/bernoulli'
import { Beat } from './Beat'
import { BernoulliChart } from './BernoulliChart'
import { BernoulliSteps } from './BernoulliSteps'
import { BernoulliValues } from './BernoulliValues'
import { short } from './format'
import { CleanButton } from './CleanButton'
import { RunBar } from './RunBar'
import { Section } from './Section'
import { TrialsTable } from './TrialsTable'
import { useSteps } from './useSteps'

const MAX_TRIES = 10000
// Four equal columns. They scroll sideways when the page is narrow.
const gridColumns =
  'min-w-120 table-fixed text-base [&_td]:px-2 [&_td]:whitespace-normal [&_th]:px-2 [&_th]:whitespace-normal [&_tr>*:first-child]:pl-0'

function Hint({ id, error, children }: { id: string; error: boolean; children: string }) {
  return (
    <span id={id} role={error ? 'alert' : undefined} className={`flex items-start gap-1 text-sm ${error ? 'text-destructive' : 'text-muted-foreground'}`}>
      {error && <TriangleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />}
      {children}
    </span>
  )
}

export function BernoulliExample() {
  const [p, setP] = useState(0.5)
  const [pText, setPText] = useState('0.5')
  const [triesText, setTriesText] = useState('100')
  const steps = useSteps<Trial>(() => runTrials(noTrials, p, 1).history[0])
  const trials = fromHistory(steps.history)
  const { running } = steps
  const observed = trials.total > 0 ? trials.successes / trials.total : undefined

  const pValid = pText.trim() !== '' && Number(pText) >= 0 && Number(pText) <= 1
  const tries = Number(triesText)
  const triesValid = Number.isInteger(tries) && tries >= 1 && tries <= MAX_TRIES

  // Old trials were drawn with another p, so they no longer compare.
  const changeP = (value: number) => {
    setP(value)
    steps.clear()
  }

  // Read top to bottom: set up and run, see the results, then the math behind them.
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        noValidate
        id="bernoulli-form"
        className="contents"
        onSubmit={(event) => {
          event.preventDefault()
          if (!pValid || !triesValid || running) return
          steps.run(tries)
        }}
      >
        <Section title="Set up and run" icon={Settings2} className="lg:col-span-4">
          <div className="flex flex-wrap items-start gap-6">
            <div className="flex w-full max-w-72 flex-col gap-2">
              <Label htmlFor="bernoulli-p">Probability of success (p)</Label>
              <Input
                id="bernoulli-p"
                type="number"
                inputMode="decimal"
                className="h-11"
                min={0}
                max={1}
                step="any"
                value={pText}
                aria-invalid={!pValid}
                aria-describedby="bernoulli-p-hint"
                onChange={(event) => {
                  const text = event.target.value
                  setPText(text)
                  const value = Number(text)
                  if (text.trim() !== '' && value >= 0 && value <= 1 && value !== p) changeP(value)
                }}
              />
              <Hint id="bernoulli-p-hint" error={!pValid}>
                {pValid ? 'From 0 to 1.' : `Enter a number from 0 to 1. Still using p = ${short(p)}.`}
              </Hint>
            </div>
            <div className="flex w-full max-w-72 flex-col gap-2">
              <Label htmlFor="bernoulli-tries">Number of trials</Label>
              <Input
                id="bernoulli-tries"
                type="number"
                inputMode="numeric"
                className="h-11"
                min={1}
                max={MAX_TRIES}
                step={1}
                value={triesText}
                aria-invalid={!triesValid}
                aria-describedby="bernoulli-tries-hint"
                onChange={(event) => setTriesText(event.target.value)}
              />
              <Hint id="bernoulli-tries-hint" error={!triesValid}>
                {triesValid ? `A whole number from 1 to ${MAX_TRIES}.` : `Enter a whole number from 1 to ${MAX_TRIES}.`}
              </Hint>
            </div>
          </div>

          <CleanButton steps={steps} empty={trials.total === 0} noun="trials" />

          {/* With results, the chart and tables show them; the sentence is only read aloud. */}
          <p role="status" aria-live={running ? 'off' : 'polite'} className={trials.total > 0 ? 'sr-only' : 'text-base text-muted-foreground'}>
            {trials.total === 0
              ? 'No trials yet. Run some to compare them with the theory.'
              : `Last outcome: ${trials.last} (${trials.last === 1 ? 'success' : 'failure'}). ${trials.successes} ${trials.successes === 1 ? 'success' : 'successes'} in ${trials.total} ${trials.total === 1 ? 'trial' : 'trials'}.`}
          </p>
        </Section>
      </form>

      <Section title="Outcomes" icon={Table2} className="lg:col-span-8">
        <Table className={gridColumns}>
          <TableCaption className="sr-only">Outcomes of one Bernoulli trial and the simulation results</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Outcome</TableHead>
              <TableHead scope="col">Bernoulli distribution</TableHead>
              <TableHead scope="col">Count</TableHead>
              <TableHead scope="col">Observed (count / trials)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableHead scope="row">Success (X = 1)</TableHead>
              <TableCell className="tabular-nums">
                <Beat>{`P(X = x) = pˣ · (1 − p)¹⁻ˣ\np¹ · (1 − p)⁰\n= ${short(p)}¹ · ${short(1 - p)}⁰\n= ${short(p)} · 1\n= ${short(p)}`}</Beat>
              </TableCell>
              <TableCell className="tabular-nums">
                <Beat>{observed === undefined ? '—' : trials.successes}</Beat>
              </TableCell>
              <TableCell className="tabular-nums">
                <Beat>{observed === undefined ? '—' : `${trials.successes} / ${trials.total} = ${short(observed)}`}</Beat>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableHead scope="row">Failure (X = 0)</TableHead>
              <TableCell className="tabular-nums">
                <Beat>{`P(X = x) = pˣ · (1 − p)¹⁻ˣ\np⁰ · (1 − p)¹\n= ${short(p)}⁰ · ${short(1 - p)}¹\n= 1 · ${short(1 - p)}\n= ${short(1 - p)}`}</Beat>
              </TableCell>
              <TableCell className="tabular-nums">
                <Beat>{observed === undefined ? '—' : trials.total - trials.successes}</Beat>
              </TableCell>
              <TableCell className="tabular-nums">
                <Beat>{observed === undefined ? '—' : `${trials.total - trials.successes} / ${trials.total} = ${short(1 - observed)}`}</Beat>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Section>

      <Section title="Step by step" icon={ListChecks} className="lg:col-span-12">
        <BernoulliSteps p={p} trials={trials} />
      </Section>

      <Section title="Probability of each outcome" icon={ChartColumnBig} className="lg:col-span-6">
        <BernoulliChart p={p} trials={trials} />
      </Section>
      <Section title="All trials" icon={ListOrdered} className="lg:col-span-6">
        <TrialsTable history={trials.history} />
      </Section>

      <Section title="Formulas" icon={Sigma} className="lg:col-span-12">
        <BernoulliValues p={p} />
      </Section>

      <RunBar
        form="bernoulli-form"
        running={steps.running}
        canRun={pValid && triesValid}
        canPrev={trials.total > 0}
        canNext={pValid}
        onPause={steps.pause}
        onPrev={steps.prev}
        onNext={steps.next}
        onRunInstantly={() => steps.runInstantly(tries)}
        className="lg:col-span-12"
      />
    </div>
  )
}
