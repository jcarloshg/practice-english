import { Bar, BarChart, CartesianGrid, LabelList, Rectangle, XAxis, YAxis, type BarShapeProps } from 'recharts'
import { ChartContainer, type ChartConfig } from '@/components/ui/chart'
import type { Trials } from '../../domain/bernoulli'

const config = { theory: { label: 'Theory' }, observed: { label: 'Observed' } } satisfies ChartConfig

// Green for success, red for failure. The axis labels name each pair, so color is not the only cue.
const GREEN = '#22C55E'
const RED = '#EF4444'

const fixed = (value: number) => value.toFixed(2)

/** Probability of each outcome. Theory is filled and observed is a dashed outline, so color is not the only cue. */
export function BernoulliChart({ p, trials }: { p: number; trials: Trials }) {
  const { total, successes } = trials
  const observed = total > 0 ? successes / total : undefined
  const data = [
    { outcome: 'Success (X = 1)', theory: p, observed, tries: successes, fill: GREEN },
    { outcome: 'Failure (X = 0)', theory: 1 - p, observed: observed === undefined ? undefined : 1 - observed, tries: total - successes, fill: RED },
  ]
  // The observed column of the latest outcome beats: a pulse over a green or red background.
  const latest = trials.last === undefined ? undefined : trials.last === 1 ? 0 : 1
  const observedShape = ({ x, y, width, height, index, background }: BarShapeProps) => {
    const beats = index === latest
    return (
      <g>
        {beats && (
          <rect
            key={`background-${total}`}
            x={x}
            y={background?.y ?? y}
            width={width}
            height={background?.height ?? height}
            rx={4}
            fill={data[index].fill}
            fillOpacity={0.3}
            className={`flash-${trials.last === 1 ? 'success' : 'failure'} opacity-0 motion-safe:animate-[flash_500ms_ease-out]`}
          />
        )}
        {/* A new key per trial restarts the pulse. */}
        <Rectangle
          key={beats ? total : 'still'}
          x={x}
          y={y}
          width={width}
          height={height}
          radius={4}
          fill="transparent"
          stroke={data[index].fill}
          strokeWidth={2}
          strokeDasharray="4 4"
          className={beats ? 'beat origin-bottom [transform-box:fill-box] motion-safe:animate-[beat_300ms_ease-out]' : undefined}
        />
      </g>
    )
  }
  const tries = (count: number) => `${count} of ${total} ${total === 1 ? 'trial' : 'trials'}`
  const summary = data
    .map((row) => `${row.outcome}: theory ${fixed(row.theory)}${row.observed === undefined ? '' : `, observed ${fixed(row.observed)}, ${tries(row.tries)}`}`)
    .join('; ')

  return (
    <div role="img" aria-label={summary} className="flex h-64 w-full flex-col">
      <ChartContainer config={config} className="aspect-auto min-h-0 w-full flex-1 text-base [&_.recharts-cartesian-axis-tick-value]:fill-foreground">
        <BarChart accessibilityLayer={false} data={data} margin={{ top: 48, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="outcome" tickLine={false} axisLine={false} />
          <YAxis domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} width={40} tickLine={false} axisLine={false} />
          <Bar dataKey="theory" radius={4} isAnimationActive={false}>
            <LabelList position="top" formatter={(value) => fixed(Number(value))} className="fill-foreground" />
          </Bar>
          {observed !== undefined && (
            <Bar dataKey="observed" shape={observedShape} fill="transparent" isAnimationActive={false}>
              <LabelList
                position="top"
                content={({ x, y, width, index }) => {
                  const row = data[Number(index)]
                  if (row?.observed === undefined) return null
                  const center = Number(x) + Number(width) / 2
                  return (
                    <text textAnchor="middle" className="fill-foreground tabular-nums">
                      <tspan x={center} y={Number(y) - 26}>
                        {fixed(row.observed)}
                      </tspan>
                      <tspan x={center} y={Number(y) - 8}>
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
      {/* The legend tells theory and observed apart by their look, whatever the color of the pair. */}
      <ul aria-hidden="true" className="flex justify-center gap-4 text-base">
        <li className="flex items-center gap-1">
          <span className="size-3 rounded-sm bg-muted-foreground" />
          {config.theory.label}
        </li>
        <li className="flex items-center gap-1">
          <span className="size-3 rounded-sm border-2 border-dashed border-muted-foreground" />
          {config.observed.label}
        </li>
      </ul>
    </div>
  )
}
