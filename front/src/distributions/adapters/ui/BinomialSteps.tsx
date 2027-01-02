import { glossary } from '../../../glossary/adapters/ui/terms'
import { choose } from '../../domain/binomial'
import { short } from './format'
import { StepList } from './StepList'
import { texNumber, texProduct } from './texFormat'

const sampleSpace = glossary.flatMap((group) => group.terms).find((term) => term.term === 'Sample space')!

/** P(X = k) worked out one step at a time. */
export function BinomialSteps({ n, k, p, probability, probabilities, mean, atMost, atLeast }: { n: number; k: number; p: number; probability: number; probabilities: ReadonlyArray<number>; mean: number; atMost: number; atLeast: number }) {
  const [P, Q] = [short(p), short(1 - p)]
  // C(n, k) = C(n, n − k), so the shorter product is enough.
  const m = Math.min(k, n - k)
  const ways = texNumber(choose(n, k))
  const successes = texNumber(p ** k)
  const failures = texNumber((1 - p) ** (n - k))
  const distance = k - mean
  /** P(X = from) + … + P(X = to), cut in the middle when it is long. */
  const sum = (from: number, to: number) => {
    const terms = probabilities.slice(from, to + 1).map(texNumber)
    return terms.length > 3 ? `${terms[0]} + ${terms[1]} + \\cdots + ${terms[terms.length - 1]}` : terms.join(' + ')
  }

  const steps = [
    {
      title: 'Sample space Ω',
      text: [sampleSpace.meaning, `Your set up has n = ${n} trials, and each one is a success (S, probability ${P}) or a failure (F, probability ${Q}). One outcome is a sequence of ${n} letters, and Ω holds all of them.`, `You are looking at k = ${k}: the event X = ${k} is the part of Ω with exactly ${k} S and ${n - k} F.`],
      lines: [`\\Omega &= \\{S, F\\}^{${n}}`, `|\\Omega| &= 2^{${n}} = ${texNumber(2 ** n)}`, `|X = ${k}| &= \\binom{${n}}{${k}} = ${ways}`],
      result: `${ways} \\text{ of } ${texNumber(2 ** n)} \\text{ outcomes have } X = ${k}`,
    },
    { title: 'Write the values', lines: [`n &= ${n}`, `k &= ${k}`, `p &= ${P}`, `1 - p &= ${Q}`, `n - k &= ${n} - ${k} = ${n - k}`] },
    {
      title: 'Count the combinations',
      lines: [`\\binom{n}{k} &= \\frac{n!}{k!\\,(n-k)!}`, `\\binom{${n}}{${k}} &= \\frac{${n}!}{${k}!\\;${n - k}!}`, ...(m === 0 ? [] : [`&= \\frac{${texProduct(n, n - m + 1)}}{${texProduct(m, 1)}}`])],
      result: `\\binom{${n}}{${k}} = ${ways}`,
    },
    { title: 'Probability of the successes', lines: [`p^{k} &= ${P}^{${k}}`], result: `p^{k} = ${successes}` },
    { title: 'Probability of the failures', lines: [`(1-p)^{n-k} &= ${Q}^{${n - k}}`], result: `(1-p)^{n-k} = ${failures}` },
    { title: 'Multiply', lines: [`P(X = k) &= \\binom{n}{k} p^{k} (1-p)^{n-k}`, `&= ${ways}`, `&\\quad \\cdot ${successes}`, `&\\quad \\cdot ${failures}`], result: `P(X = ${k}) = ${texNumber(probability)}` },
    { title: 'Add up to k', lines: [`P(X \\le k) &= P(X = 0) + \\cdots + P(X = k)`, `&= ${sum(0, k)}`], result: `P(X \\le ${k}) = ${texNumber(atMost)}` },
    { title: 'Add from k', lines: [`P(X \\ge k) &= P(X = k) + \\cdots + P(X = n)`, `&= ${sum(k, n)}`], result: `P(X \\ge ${k}) = ${texNumber(atLeast)}` },
    { title: 'Compare with the mean', lines: [`\\mu &= n\\,p = ${n} \\cdot ${P} = ${short(mean)}`, `k - \\mu &= ${k} - ${short(mean)}`], result: `k - \\mu = ${short(distance)}` },
  ]

  return <StepList steps={steps} className="xl:grid-cols-3" />
}
