import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { bernoulli } from '../../domain/bernoulli'
import { short } from './format'

function Step({ title, lines }: { title: string; lines: string[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-base font-bold">{title}</h4>
      <ol className="flex list-decimal flex-col gap-1 pl-6 text-base tabular-nums">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
    </section>
  )
}

/** The mean, median, variance and standard deviation of Bernoulli(p), worked out with the current p. */
export function BernoulliSteps({ p }: { p: number }) {
  const { failure, mean, median, variance, std } = bernoulli(p)
  const [P, Q] = [short(p), short(failure)]
  const compare = failure > 0.5 ? `${Q} > 0.5, so the median is 0.` : failure < 0.5 ? `${Q} < 0.5, so the median is 1.` : `${Q} = 0.5, so every value from 0 to 1 is a median; by convention it is 0.5.`

  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="steps">
        <AccordionTrigger className="min-h-11 items-center text-base font-bold">Step by step: mean, median, variance and std</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-6">
          <Step title="Mean" lines={['μ = 1 · p + 0 · (1 − p) = p', `μ = 1 · ${P} + 0 · ${Q}`, `μ = ${short(mean)}`]} />
          <Step
            title="Median"
            lines={['The median is where the cumulative probability reaches 0.5.', `P(X ≤ 0) = 1 − p = 1 − ${P} = ${Q}`, compare, `Median = ${short(median)}`]}
          />
          <Step title="Variance" lines={['σ² = p · (1 − p)', `σ² = ${P} · ${Q}`, `σ² = ${short(variance)}`]} />
          <Step title="Standard deviation (std)" lines={['σ = √σ²', `σ = √${short(variance)}`, `σ = ${short(std)}`]} />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
