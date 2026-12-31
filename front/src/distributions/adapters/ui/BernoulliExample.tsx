import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TriangleAlert } from 'lucide-react'
import { useRef, useState } from 'react'
import { noTrials, runTrials } from '../../domain/bernoulli'
import { BernoulliChart } from './BernoulliChart'
import { BernoulliFormulas } from './BernoulliFormulas'
import { BernoulliSteps } from './BernoulliSteps'
import { short } from './format'

const MAX_TRIES = 10000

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
  const [trials, setTrials] = useState(noTrials)
  // What the last clearing threw away, so it can be brought back.
  const [cleared, setCleared] = useState<{ p: number; trials: typeof noTrials }>()
  const runButton = useRef<HTMLButtonElement>(null)

  const observed = trials.total > 0 ? trials.successes / trials.total : undefined

  const pValid = pText.trim() !== '' && Number(pText) >= 0 && Number(pText) <= 1
  const tries = Number(triesText)
  const triesValid = Number.isInteger(tries) && tries >= 1 && tries <= MAX_TRIES

  // Old trials were drawn with another p, so they no longer compare.
  const clearTrials = () => {
    if (trials.total > 0) setCleared({ p, trials })
    setTrials(noTrials)
  }
  const changeP = (value: number) => {
    setP(value)
    clearTrials()
  }
  const undo = () => {
    if (!cleared) return
    setP(cleared.p)
    setPText(short(cleared.p))
    setTrials(cleared.trials)
    setCleared(undefined)
    // The Undo button goes away, so keep the keyboard focus on the form.
    runButton.current?.focus()
  }

  return (
    <div className="flex flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Bernoulli distribution</h2>
        <p className="max-w-2xl">
          One trial with two outcomes, like a coin that may be unfair: 1 (success) with probability p, or 0 (failure) with probability 1 − p.
        </p>
      </div>

      <div className="grid gap-8 xl:grid-cols-12">
        <form
          noValidate
          className="flex min-w-0 flex-col gap-4 xl:col-span-7"
          onSubmit={(event) => {
            event.preventDefault()
            if (!pValid || !triesValid) return
            setCleared(undefined)
            setTrials((current) => runTrials(current, p, tries))
          }}
        >
          <div className="flex flex-col gap-4">
            <div className="flex max-w-72 flex-col gap-2">
              <Label htmlFor="bernoulli-tries">Number of tries</Label>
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

            <div className="flex flex-col gap-2">
              <Table>
                <TableCaption className="sr-only">Outcomes of one Bernoulli trial and the simulation results</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Outcome</TableHead>
                    <TableHead scope="col">Formula pˣ · (1 − p)¹⁻ˣ</TableHead>
                    <TableHead scope="col" className="text-right">Probability</TableHead>
                    <TableHead scope="col" className="text-right">Tries</TableHead>
                    <TableHead scope="col" className="text-right">Observed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow className="h-14">
                    <TableHead scope="row">Success (X = 1)</TableHead>
                    <TableCell className="tabular-nums">{`${short(p)}¹ · ${short(1 - p)}⁰ = ${short(p)}`}</TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="number"
                        inputMode="decimal"
                        className="ml-auto h-11 w-24 text-right"
                        min={0}
                        max={1}
                        step="any"
                        value={pText}
                        aria-label="Probability of success (p)"
                        aria-invalid={!pValid}
                        aria-describedby="bernoulli-p-hint"
                        onChange={(event) => {
                          const text = event.target.value
                          setPText(text)
                          const value = Number(text)
                          if (text.trim() !== '' && value >= 0 && value <= 1 && value !== p) changeP(value)
                        }}
                      />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{observed === undefined ? '—' : trials.successes}</TableCell>
                    <TableCell className="text-right tabular-nums">{observed === undefined ? '—' : short(observed)}</TableCell>
                  </TableRow>
                  <TableRow className="h-14">
                    <TableHead scope="row">Failure (X = 0)</TableHead>
                    <TableCell className="tabular-nums">{`${short(p)}⁰ · ${short(1 - p)}¹ = ${short(1 - p)}`}</TableCell>
                    <TableCell className="text-right tabular-nums">{short(1 - p)}</TableCell>
                    <TableCell className="text-right tabular-nums">{observed === undefined ? '—' : trials.total - trials.successes}</TableCell>
                    <TableCell className="text-right tabular-nums">{observed === undefined ? '—' : short(1 - observed)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <Hint id="bernoulli-p-hint" error={!pValid}>
                {pValid ? 'Type p, from 0 to 1, in the Success row. Changing it clears the trials.' : `Enter a number from 0 to 1. Still using p = ${short(p)}.`}
              </Hint>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button ref={runButton} type="submit" className="h-11" disabled={!pValid || !triesValid}>
              Run trials
            </Button>
            <Button type="button" variant="ghost" className="h-11" disabled={trials.total === 0} onClick={clearTrials}>
              Reset
            </Button>
          </div>
        </form>

        <div className="flex min-w-0 flex-col gap-4 xl:col-span-5">
          <div className="flex min-h-11 flex-wrap items-center gap-4">
            <p role="status" className="text-base">
              {trials.total === 0
                ? cleared
                  ? 'Trials cleared.'
                  : 'No trials yet. Run some to compare them with the theory.'
                : `Last outcome: ${trials.last} (${trials.last === 1 ? 'success' : 'failure'}). ${trials.successes} ${trials.successes === 1 ? 'success' : 'successes'} in ${trials.total} ${trials.total === 1 ? 'trial' : 'trials'}.`}
            </p>
            {cleared && trials.total === 0 && (
              <Button type="button" variant="outline" className="h-11" onClick={undo}>
                Undo
              </Button>
            )}
          </div>

          <BernoulliChart p={p} trials={trials} />
        </div>
      </div>

      <div className="grid items-start gap-8 border-t pt-6 xl:grid-cols-2">
        <BernoulliFormulas p={p} />
        <BernoulliSteps p={p} />
      </div>
    </div>
  )
}
