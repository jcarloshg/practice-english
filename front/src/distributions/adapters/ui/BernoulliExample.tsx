import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ChartColumnBig, ListOrdered, Pause, Play, Settings2, Sigma, SkipBack, SkipForward, Table2, Trash2, TriangleAlert, Zap, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { fromHistory, noTrials, runTrials, type Trial } from '../../domain/bernoulli'
import { Beat } from './Beat'
import { BernoulliChart } from './BernoulliChart'
import { BernoulliValues } from './BernoulliValues'
import { short } from './format'
import { TrialsTable } from './TrialsTable'

const MAX_TRIES = 10000
const STEP_MS = 1000
// Five equal columns. They scroll sideways when the page is narrow.
const gridColumns =
  'min-w-120 table-fixed text-base [&_td]:px-2 [&_td]:whitespace-normal [&_th]:px-2 [&_th]:whitespace-normal [&_tr>*:first-child]:pl-0'

function Section({ title, icon: Icon, className, children }: { title: string; icon: LucideIcon; className: string; children: ReactNode }) {
  return (
    <Card className={`min-w-0 shadow-none ${className}`}>
      <CardHeader>
        <CardTitle>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Icon size={20} aria-hidden="true" className="shrink-0" />
            {title}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">{children}</CardContent>
    </Card>
  )
}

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

  const observed = trials.total > 0 ? trials.successes / trials.total : undefined

  const pValid = pText.trim() !== '' && Number(pText) >= 0 && Number(pText) <= 1
  const tries = Number(triesText)
  const triesValid = Number.isInteger(tries) && tries >= 1 && tries <= MAX_TRIES

  // Old trials were drawn with another p, so they no longer compare.
  // Trials that Prev took back, latest first to return. Next brings them back before drawing new ones.
  const [undone, setUndone] = useState<ReadonlyArray<Trial>>([])
  // How many trials Run still has to add.
  const [remaining, setRemaining] = useState(0)
  const running = remaining > 0

  const clearTrials = () => {
    setTrials(noTrials)
    setUndone([])
    setRemaining(0)
  }
  const next = () => {
    const trial = undone.at(-1)
    if (trial === undefined) {
      setTrials((current) => runTrials(current, p, 1))
    } else {
      setTrials((current) => fromHistory([...current.history, trial]))
      setUndone(undone.slice(0, -1))
    }
  }
  const prev = () => {
    const last = trials.history.at(-1)
    if (last === undefined) return
    setUndone([...undone, last])
    setTrials(fromHistory(trials.history.slice(0, -1)))
  }

  useEffect(() => {
    if (remaining === 0) return
    const timer = setTimeout(() => {
      next()
      setRemaining(remaining - 1)
    }, STEP_MS)
    return () => clearTimeout(timer)
    // One timer per step: each change of `remaining` schedules the following trial with fresh state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining])
  const changeP = (value: number) => {
    setP(value)
    clearTrials()
  }

  // Read top to bottom: set up and run, see the results, then the math behind them.
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        noValidate
        className="contents"
        onSubmit={(event) => {
          event.preventDefault()
          if (!pValid || !triesValid || running) return
          // The first trial shows at once, the rest every second.
          next()
          setRemaining(tries - 1)
        }}
      >
        <Section title="Set up and run" icon={Settings2} className="lg:col-span-6">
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

          <div className="flex flex-wrap items-center gap-2">
            {/* Separate keys, so a click on Pause can never turn into a submit. */}
            {running ? (
              <Button key="pause" type="button" className="h-11 min-w-24" onClick={() => setRemaining(0)}>
                <Pause aria-hidden="true" />
                Pause
              </Button>
            ) : (
              <Button key="run" type="submit" className="h-11 min-w-24" disabled={!pValid || !triesValid}>
                <Play aria-hidden="true" />
                Run
              </Button>
            )}
            <Button type="button" variant="outline" className="h-11" disabled={running || trials.total === 0} onClick={prev}>
              <SkipBack aria-hidden="true" />
              Prev
            </Button>
            <Button type="button" variant="outline" className="h-11" disabled={running || !pValid} onClick={next}>
              <SkipForward aria-hidden="true" />
              Next
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11"
              disabled={running || !pValid || !triesValid}
              onClick={() => {
                setUndone([])
                setTrials((current) => runTrials(current, p, tries))
              }}
            >
              <Zap aria-hidden="true" />
              Run instantly
            </Button>
            {/* Clearing cannot be undone, so it sits apart and asks first. */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="ghost" className="ml-auto h-11" disabled={trials.total === 0 && undone.length === 0}>
                  <Trash2 aria-hidden="true" />
                  Clean
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear all trials?</AlertDialogTitle>
                  <AlertDialogDescription>This removes every trial and its results. It cannot be undone.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="h-11">Cancel</AlertDialogCancel>
                  <AlertDialogAction className="h-11" onClick={clearTrials}>
                    Clear trials
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          {/* With results, the chart and tables show them; the sentence is only read aloud. */}
          <p role="status" aria-live={running ? 'off' : 'polite'} className={trials.total > 0 ? 'sr-only' : 'text-base text-muted-foreground'}>
            {trials.total === 0
              ? 'No trials yet. Run some to compare them with the theory.'
              : `Last outcome: ${trials.last} (${trials.last === 1 ? 'success' : 'failure'}). ${trials.successes} ${trials.successes === 1 ? 'success' : 'successes'} in ${trials.total} ${trials.total === 1 ? 'trial' : 'trials'}.`}
          </p>
        </Section>
      </form>

      <Section title="Outcomes" icon={Table2} className="lg:col-span-6">
        <Table className={gridColumns}>
          <TableCaption className="sr-only">Outcomes of one Bernoulli trial and the simulation results</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Outcome</TableHead>
              <TableHead scope="col">Probability</TableHead>
              <TableHead scope="col">Bernoulli distribution</TableHead>
              <TableHead scope="col">Count</TableHead>
              <TableHead scope="col">Observed (count / trials)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableHead scope="row">Success (X = 1)</TableHead>
              <TableCell className="tabular-nums">
                <Beat>{short(p)}</Beat>
              </TableCell>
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
                <Beat>{short(1 - p)}</Beat>
              </TableCell>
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

      <Section title="Probability of each outcome" icon={ChartColumnBig} className="lg:col-span-6">
        <BernoulliChart p={p} trials={trials} />
      </Section>
      <Section title="All trials" icon={ListOrdered} className="lg:col-span-6">
        <TrialsTable history={trials.history} />
      </Section>

      <Section title="Formulas" icon={Sigma} className="lg:col-span-12">
        <BernoulliValues p={p} />
      </Section>
    </div>
  )
}
