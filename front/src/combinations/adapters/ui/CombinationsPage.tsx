import { Check, Grid3x3, ListChecks, ListOrdered, Settings2, Shuffle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Beat } from '../../../distributions/adapters/ui/Beat'
import { tiny } from '../../../distributions/adapters/ui/format'
import { NumberField } from '../../../distributions/adapters/ui/NumberField'
import { RunControls } from '../../../distributions/adapters/ui/RunControls'
import { Section } from '../../../distributions/adapters/ui/Section'
import { StepList } from '../../../distributions/adapters/ui/StepList'
import { texNumber, texProduct } from '../../../distributions/adapters/ui/texFormat'
import { useSteps } from '../../../distributions/adapters/ui/useSteps'
import { choose } from '../../../distributions/domain/binomial'
import { allCombinations, randomCombination } from '../../domain/combinations'
import { PageTitle } from '../../../layout/PageTitle'

const MAX_N = 20
const MAX_DRAWS = 10000
const MAX_LISTED = 500

const whole = (text: string, min: number, max: number) => text.trim() !== '' && Number.isInteger(Number(text)) && Number(text) >= min && Number(text) <= max
const show = (combination: number[]) => `{${combination.join(', ')}}`

export function CombinationsPage() {
  const [n, setN] = useState(5)
  const [k, setK] = useState(2)
  const [nText, setNText] = useState('5')
  const [kText, setKText] = useState('2')
  const [drawsText, setDrawsText] = useState('20')

  const steps = useSteps(() => randomCombination(n, k))
  const { history, running } = steps
  const latest = history.at(-1)

  const nValid = whole(nText, 1, MAX_N)
  const kValid = whole(kText, 0, n)
  const drawsValid = whole(drawsText, 1, MAX_DRAWS)
  const count = Number(drawsText)
  const total = choose(n, k)

  const possible = useMemo(() => (total <= MAX_LISTED ? allCombinations(n, k).map(show) : []), [n, k, total])
  const times = new Map<string, number>()
  for (const combination of history) times.set(show(combination), (times.get(show(combination)) ?? 0) + 1)

  // Old draws came from other values, so they no longer compare.
  const changeN = (text: string) => {
    setNText(text)
    const value = Number(text)
    if (!whole(text, 1, MAX_N) || value === n) return
    setN(value)
    if (k > value) {
      setK(value)
      setKText(String(value))
    }
    steps.clear()
  }
  const changeK = (text: string) => {
    setKText(text)
    if (!whole(text, 0, n) || Number(text) === k) return
    setK(Number(text))
    steps.clear()
  }

  const m = Math.min(k, n - k)
  const working = [
    { title: 'Write the values', lines: [`n &= ${n}`, `k &= ${k}`] },
    { title: 'Write the formula', lines: [`\\binom{n}{k} &= \\frac{n!}{k!\\,(n-k)!}`, `\\binom{${n}}{${k}} &= \\frac{${n}!}{${k}!\\;${n - k}!}`] },
    { title: 'Cancel the factorials', lines: m === 0 ? [] : [`\\binom{${n}}{${k}} &= \\frac{${texProduct(n, n - m + 1)}}{${texProduct(m, 1)}}`], result: `\\binom{${n}}{${k}} = ${texNumber(total)}` },
    { title: 'Read the result', lines: [`&\\text{${tiny(total)} possible combinations}`], result: `P(\\text{each}) = \\frac{1}{${texNumber(total)}}` },
  ]

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <PageTitle path="/combinations">Combinations</PageTitle>
        <p className="text-muted-foreground">Choose k of n items. The order does not matter.</p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          noValidate
          className="contents"
          onSubmit={(event) => {
            event.preventDefault()
            if (nValid && kValid && drawsValid && !running) steps.run(count)
          }}
        >
          <Section title="Set up and run" icon={Settings2} className="lg:col-span-4">
            <NumberField id="combinations-n" label="Items (n)" value={nText} valid={nValid} hint={`From 1 to ${MAX_N}.`} error={`Enter a whole number from 1 to ${MAX_N}. Still using n = ${n}.`} onChange={changeN} />
            <NumberField id="combinations-k" label="Items to choose (k)" value={kText} valid={kValid} hint={`From 0 to ${n}.`} error={`Enter a whole number from 0 to ${n}. Still using k = ${k}.`} onChange={changeK} />
            <NumberField id="combinations-draws" label="Number of draws" value={drawsText} valid={drawsValid} hint={`From 1 to ${MAX_DRAWS}.`} error={`Enter a whole number from 1 to ${MAX_DRAWS}.`} onChange={setDrawsText} />
            <RunControls steps={steps} empty={history.length === 0} canStep={nValid && kValid} canRun={nValid && kValid && drawsValid} count={count} noun="draws" />
          </Section>
        </form>

        <Section title="Latest draw" icon={Shuffle} className="lg:col-span-8">
          {/* A chosen item has a filled background and a check, so color is not the only cue. */}
          <ul aria-label="Items" className="flex flex-wrap gap-2">
            {Array.from({ length: n }, (_, index) => {
              const chosen = latest?.includes(index + 1) ?? false
              return (
                <li key={index} className={`flex size-14 items-center justify-center gap-1 rounded-lg border text-base tabular-nums ${chosen ? 'bg-primary font-bold text-primary-foreground' : ''}`}>
                  {index + 1}
                  {chosen && <Check size={16} aria-label="chosen" />}
                </li>
              )
            })}
          </ul>
          <p role="status" aria-live={running ? 'off' : 'polite'} className="text-base">
            {latest === undefined ? 'No draws yet. Run some to pick items at random.' : `Draw ${history.length}: ${show(latest)}`}
          </p>
        </Section>

        <Section title="Step by step" icon={ListChecks} className="lg:col-span-12">
          <StepList steps={working} className="xl:grid-cols-4" />
        </Section>

        <Section title="All combinations" icon={Grid3x3} className="lg:col-span-6">
          <p className="text-base tabular-nums">
            <Beat>{`Seen ${times.size} of ${tiny(total)}`}</Beat>
          </p>
          {total > MAX_LISTED ? (
            <p className="text-muted-foreground">Too many to list. Choose values with up to {MAX_LISTED} combinations.</p>
          ) : (
            <ul aria-label="All combinations" tabIndex={0} className="flex max-h-64 flex-wrap content-start gap-2 overflow-auto rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              {possible.map((combination) => {
                const seen = times.get(combination)
                return (
                  <li key={combination} className={`rounded-md border px-2 py-1 text-sm tabular-nums ${seen ? 'bg-accent font-bold' : 'text-muted-foreground'}`}>
                    {combination}
                    {seen ? ` ×${seen}` : ''}
                  </li>
                )
              })}
            </ul>
          )}
        </Section>

        <Section title="All draws" icon={ListOrdered} className="lg:col-span-6">
          <div role="region" aria-label="All draws" tabIndex={0} className="h-64 overflow-auto rounded-md border outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            <Table className="table-fixed">
              <TableCaption className="sr-only">All draws, the latest first</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Draw</TableHead>
                  <TableHead scope="col">Combination</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="tabular-nums">
                {history.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-muted-foreground">
                      No draws yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  history
                    .slice(-MAX_LISTED)
                    .map((combination, index, shown) => ({ combination, number: history.length - shown.length + index + 1 }))
                    .reverse()
                    .map(({ combination, number }) => (
                      <TableRow key={number}>
                        <TableCell>{number}</TableCell>
                        <TableCell className="whitespace-normal">{show(combination)}</TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </div>
          {history.length > MAX_LISTED && <p className="text-sm text-muted-foreground">Showing the latest {MAX_LISTED} draws.</p>}
        </Section>
      </div>
    </section>
  )
}
