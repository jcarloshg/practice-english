import { glossary } from '../../../glossary/adapters/ui/terms'
import { TermsTable } from '../../../glossary/adapters/ui/TermsTable'

// Every formula the binomial page calculates with, in the order the work uses them.
const USED = [
  'Probability of success',
  'Factorial',
  'Combinations',
  'Binomial probability',
  'Cumulative distribution function',
  'Binomial mean',
  'Binomial median',
  'Binomial variance',
  'Standard deviation',
  'Number of failures',
  'Relative frequency',
  'Deviation from the mean',
  'Sample mean',
]

const all = glossary.flatMap((group) => group.terms)
const terms = USED.map((name) => {
  const found = all.find((term) => term.term === name)
  if (!found) throw new Error(`The glossary has no term "${name}"`)
  return found
})

/** The formulas of the page, as the glossary explains them. */
export function BinomialFormulaReference() {
  return <TermsTable title="Formulas used on this page" terms={terms} />
}
