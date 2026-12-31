import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TriangleAlert } from 'lucide-react'
import { useRef, useState } from 'react'
import { noTrials, runTrials } from '../../domain/bernoulli'
import { BernoulliChart } from './BernoulliChart'
import { short } from './format'

const MAX_TRIES = 10000
// Five equal columns. From lg, each one covers 2 of the page's 12 columns: a sixth of (width + one 24px gutter),
// so every column starts where a grid column starts. All share one padding and alignment, to look equal too.
const gridColumns =
  'min-w-xl table-fixed lg:w-[calc((100%+1.5rem)*5/6)] lg:min-w-0 [&_td]:pr-2 [&_td]:pl-6 [&_td]:whitespace-normal [&_th]:pr-2 [&_th]:pl-6 [&_th]:whitespace-normal'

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
    <Card className="shadow-none">
      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">Bernoulli distribution</h2>
        </div>

        <div className="flex flex-col gap-8">
          <form
            noValidate
            className="flex min-w-0 flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!pValid || !triesValid) return
              setCleared(undefined)
              setTrials((current) => runTrials(current, p, tries))
            }}
          >
            <div className="flex flex-col gap-4">
              <div className="flex max-w-72 flex-col gap-2">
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

              <div className="flex flex-col gap-2">
                <div className="lg:-mx-[25px]">
                  <Table className={gridColumns}>
                    <TableCaption className="sr-only">Outcomes of one Bernoulli trial and the simulation results</TableCaption>
                    <TableHeader>
                      <TableRow>
                        <TableHead scope="col">Outcome</TableHead>
                        <TableHead scope="col">Probability</TableHead>
                        <TableHead scope="col">Formula pˣ · (1 − p)¹⁻ˣ</TableHead>
                        <TableHead scope="col">Count</TableHead>
                        <TableHead scope="col">Observed</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow className="h-14">
                        <TableHead scope="row">Success (X = 1)</TableHead>
                        <TableCell>
                          <Input
                            type="number"
                            inputMode="decimal"
                            className="h-11 w-24"
                            min={0}
                            max={1}
                            step="any"
                            value={pText}
                            aria-label="Probability of success (p)"
                            aria-invalid={!pValid}
                            aria-describedby={pValid ? undefined : 'bernoulli-p-hint'}
                            onChange={(event) => {
                              const text = event.target.value
                              setPText(text)
                              const value = Number(text)
                              if (text.trim() !== '' && value >= 0 && value <= 1 && value !== p) changeP(value)
                            }}
                          />
                        </TableCell>
                        <TableCell className="tabular-nums">{`${short(p)}¹ · ${short(1 - p)}⁰ = ${short(p)}`}</TableCell>
                        <TableCell className="tabular-nums">{observed === undefined ? '—' : trials.successes}</TableCell>
                        <TableCell className="tabular-nums">{observed === undefined ? '—' : short(observed)}</TableCell>
                      </TableRow>
                      <TableRow className="h-14">
                        <TableHead scope="row">Failure (X = 0)</TableHead>
                        <TableCell className="tabular-nums">{short(1 - p)}</TableCell>
                        <TableCell className="tabular-nums">{`${short(p)}⁰ · ${short(1 - p)}¹ = ${short(1 - p)}`}</TableCell>
                        <TableCell className="tabular-nums">{observed === undefined ? '—' : trials.total - trials.successes}</TableCell>
                        <TableCell className="tabular-nums">{observed === undefined ? '—' : short(1 - observed)}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
                {!pValid && (
                  <Hint id="bernoulli-p-hint" error>
                    {`Enter a number from 0 to 1. Still using p = ${short(p)}.`}
                  </Hint>
                )}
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

          <div className="flex min-w-0 flex-col gap-4">
            {/* With results, the table and chart show them; the sentence is only read aloud. */}
            <div className={trials.total > 0 ? 'sr-only' : 'flex min-h-11 flex-wrap items-center gap-4'}>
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
      </CardContent>
    </Card>
  )
}
