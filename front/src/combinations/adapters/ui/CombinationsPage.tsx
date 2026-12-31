import { Grid3x3, ListChecks, Settings2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { tiny } from '../../../distributions/adapters/ui/format'
import { NumberField } from '../../../distributions/adapters/ui/NumberField'
import { Section } from '../../../distributions/adapters/ui/Section'
import { StepList } from '../../../distributions/adapters/ui/StepList'
import { texNumber, texProduct } from '../../../distributions/adapters/ui/texFormat'
import { choose } from '../../../distributions/domain/binomial'
import { allCombinations } from '../../domain/combinations'
import { PageTitle } from '../../../layout/PageTitle'

const MAX_N = 20
const MAX_LISTED = 500

const whole = (text: string, min: number, max: number) => text.trim() !== '' && Number.isInteger(Number(text)) && Number(text) >= min && Number(text) <= max
const show = (combination: number[]) => `{${combination.join(', ')}}`

export function CombinationsPage() {
  const [n, setN] = useState(5)
  const [k, setK] = useState(2)
  const [nText, setNText] = useState('5')
  const [kText, setKText] = useState('2')

  const nValid = whole(nText, 1, MAX_N)
  const kValid = whole(kText, 0, n)
  const total = choose(n, k)

  const possible = useMemo(() => (total <= MAX_LISTED ? allCombinations(n, k).map(show) : []), [n, k, total])

  const changeN = (text: string) => {
    setNText(text)
    const value = Number(text)
    if (!whole(text, 1, MAX_N) || value === n) return
    setN(value)
    if (k > value) {
      setK(value)
      setKText(String(value))
    }
  }
  const changeK = (text: string) => {
    setKText(text)
    if (!whole(text, 0, n) || Number(text) === k) return
    setK(Number(text))
  }

  const m = Math.min(k, n - k)
  // The larger factorial below, (n − m)!, also ends n!, so both cancel.
  const big = n - m
  const top = m === 0 ? '1' : texProduct(n, big + 1)
  const bottom = m === 0 ? '1' : texProduct(m, 1)
  // total × m! is the product left on top.
  const topValue = total * Array.from({ length: m }, (_, index) => index + 1).reduce((a, b) => a * b, 1)
  const small = m === 0 ? '0!' : `(${bottom})`
  const cancelling = [
    `&\\text{Write } ${n}! \\text{ until you reach } ${big}!`,
    `${n}! &= ${m === 0 ? '' : `${top} \\cdot `}${big}!`,
    `&\\text{Cross out } ${big}! \\text{ above and below}`,
    `\\binom{${n}}{${k}} &= \\frac{${m === 0 ? '' : `${top} \\cdot `}\\cancel{${big}!}}{${small} \\cdot \\cancel{${big}!}}`,
    `&\\text{Multiply what is left}`,
    `&= \\frac{${top}}{${bottom}} = \\frac{${texNumber(topValue)}}{${texNumber(topValue / total)}}`,
    `&\\text{Divide}`,
    `&= ${texNumber(total)}`,
  ]
  const working = [
    { title: 'Write the values', lines: [`n &= ${n}`, `k &= ${k}`] },
    {
      title: 'Write the formula',
      lines: [
        `&\\text{Count the ways to choose } k \\text{ of } n`,
        `\\binom{n}{k} &= \\frac{n!}{k!\\,(n-k)!}`,
        `&\\text{A factorial multiplies down to 1}`,
        `x! &= x \\cdot (x-1) \\cdots 1, \\quad 0! = 1`,
        `&\\text{Put in } n = ${n} \\text{ and } k = ${k}`,
        `\\binom{${n}}{${k}} &= \\frac{${n}!}{${k}!\\,(${n}-${k})!}`,
        `&= \\frac{${n}!}{${k}!\\;${n - k}!}`,
      ],
    },
    { title: 'Cancel the factorials', lines: cancelling, result: `\\binom{${n}}{${k}} = ${texNumber(total)}` },
    { title: 'Read the result', lines: [`&\\text{${tiny(total)} possible combinations}`], result: `P(\\text{each}) = \\frac{1}{${texNumber(total)}}` },
  ]

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <PageTitle path="/combinations">Combinations</PageTitle>
        <p className="text-muted-foreground">Choose k of n items. The order does not matter.</p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Section title="Set up" icon={Settings2} className="lg:col-span-4">
          <NumberField id="combinations-n" label="Items (n)" value={nText} valid={nValid} hint={`From 1 to ${MAX_N}.`} error={`Enter a whole number from 1 to ${MAX_N}. Still using n = ${n}.`} onChange={changeN} />
          <NumberField id="combinations-k" label="Items to choose (k)" value={kText} valid={kValid} hint={`From 0 to ${n}.`} error={`Enter a whole number from 0 to ${n}. Still using k = ${k}.`} onChange={changeK} />
        </Section>

        <Section title="All combinations" icon={Grid3x3} className="lg:col-span-8">
          {total > MAX_LISTED ? (
            <p className="text-muted-foreground">Too many to list. Choose values with up to {MAX_LISTED} combinations.</p>
          ) : (
            <ul aria-label="All combinations" tabIndex={0} className="flex max-h-64 flex-wrap content-start gap-2 overflow-auto rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              {possible.map((combination) => (
                <li key={combination} className="rounded-md border px-2 py-1 text-sm tabular-nums">
                  {combination}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Step by step" icon={ListChecks} className="lg:col-span-12">
          <StepList steps={working} className="xl:grid-cols-2" />
        </Section>
      </div>
    </section>
  )
}
