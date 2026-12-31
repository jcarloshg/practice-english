import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartLegend, ChartLegendContent, type ChartConfig } from '@/components/ui/chart'
import type { Trials } from '../../domain/bernoulli'

const config = {
  theory: { label: 'Theory', color: 'var(--chart-2)' },
  observed: { label: 'Observed', color: 'var(--foreground)' },
} satisfies ChartConfig

const fixed = (value: number) => value.toFixed(2)

/** Probability of each outcome. Theory is filled and observed is a dashed outline, so color is not the only cue. */
export function BernoulliChart({ p, trials }: { p: number; trials: Trials }) {
  const { total, successes } = trials
  const observed = total > 0 ? successes / total : undefined
  const data = [
    { outcome: 'Success (X = 1)', theory: p, observed, tries: successes },
    { outcome: 'Failure (X = 0)', theory: 1 - p, observed: observed === undefined ? undefined : 1 - observed, tries: total - successes },
  ]
  const tries = (count: number) => `${count} of ${total} ${total === 1 ? 'trial' : 'trials'}`
  const summary = data
    .map((row) => `${row.outcome}: theory ${fixed(row.theory)}${row.observed === undefined ? '' : `, observed ${fixed(row.observed)}, ${tries(row.tries)}`}`)
    .join('; ')

  return (
    <div role="img" aria-label={summary}>
      <ChartContainer config={config} className="aspect-auto h-64 w-full">
        <BarChart accessibilityLayer={false} data={data} margin={{ top: 40, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="outcome" tickLine={false} axisLine={false} />
          <YAxis domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} width={40} tickLine={false} axisLine={false} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="theory" fill="var(--color-theory)" radius={4} isAnimationActive={false}>
            <LabelList position="top" formatter={(value) => fixed(Number(value))} className="fill-foreground" />
          </Bar>
          {observed !== undefined && (
            <Bar dataKey="observed" fill="transparent" stroke="var(--color-observed)" strokeWidth={2} strokeDasharray="4 4" radius={4} isAnimationActive={false}>
              <LabelList
                position="top"
                content={({ x, y, width, index }) => {
                  const row = data[Number(index)]
                  if (row?.observed === undefined) return null
                  const center = Number(x) + Number(width) / 2
                  return (
                    <text textAnchor="middle" className="fill-foreground tabular-nums">
                      <tspan x={center} y={Number(y) - 20}>
                        {fixed(row.observed)}
                      </tspan>
                      <tspan x={center} y={Number(y) - 6}>
                        {tries(row.tries)}
                      </tspan>
                    </text>
                  )
                }}
              />
            </Bar>
          )}
        </BarChart>
      </ChartContainer>
    </div>
  )
}
