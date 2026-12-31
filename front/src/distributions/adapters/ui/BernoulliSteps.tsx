import { short } from './format'
import { StepList } from './StepList'

/** P(X = 1) and P(X = 0) worked out one step at a time. */
export function BernoulliSteps({ p }: { p: number }) {
  const [P, Q] = [short(p), short(1 - p)]

  const steps = [
    { title: 'Write the values', lines: [`p = ${P}`, `1 − p = 1 − ${P} = ${Q}`, 'x is 1 (success) or 0 (failure)'] },
    { title: 'Success, x = 1', lines: ['P(X = 1) = p¹ · (1 − p)⁰', `= ${P}¹ · ${Q}⁰`, `= ${P} · 1`, `P(X = 1) = ${P}`] },
    { title: 'Failure, x = 0', lines: ['P(X = 0) = p⁰ · (1 − p)¹', `= ${P}⁰ · ${Q}¹`, `= 1 · ${Q}`, `P(X = 0) = ${Q}`] },
    { title: 'Check the total', lines: ['P(X = 1) + P(X = 0) = 1', `${P} + ${Q} = 1`] },
  ]

  return <StepList steps={steps} className="xl:grid-cols-4" />
}
