import { Bar, BarChart, CartesianGrid, Rectangle, XAxis, YAxis, type BarShapeProps } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { short } from './format'

const config = { theory: { label: 'Theory', color: 'var(--chart-2)' }, observed: { label: 'Observed', color: 'var(--foreground)' } } satisfies ChartConfig

export interface Point {
  k: number
  theory: number
  observed?: number
}

/** Probability of each number of successes. Theory is filled and observed is a dashed outline. */
export function BinomialChart({ points, latest, experiments, summary }: { points: Point[]; latest?: number; experiments: number; summary: string }) {
  // The column of the latest result beats once.
  const observedShape = ({ x, y, width, height, index }: BarShapeProps) => {
    const beats = points[index]?.k === latest
    return (
      <Rectangle
        key={beats ? experiments : 'still'}
        x={x}
        y={y}
        width={width}
        height={height}
        fill={beats ? 'var(--color-observed)' : 'transparent'}
        fillOpacity={0.3}
        stroke="var(--color-observed)"
        strokeDasharray="4 4"
        className={beats ? 'origin-bottom [transform-box:fill-box] motion-safe:animate-[beat_300ms_ease-out]' : undefined}
      />
    )
  }

  return (
    <div role="img" aria-label={summary} className="flex h-64 w-full flex-col">
      <ChartContainer config={config} className="aspect-auto min-h-0 w-full flex-1 text-sm [&_.recharts-cartesian-axis-tick-value]:fill-foreground">
        <BarChart accessibilityLayer={false} data={points} barGap="-100%" margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="k" tickLine={false} axisLine={false} />
          <YAxis width={48} tickLine={false} axisLine={false} tickFormatter={(value: number) => short(value)} />
          <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, items) => `k = ${items[0]?.payload.k}`} />} />
          <Bar dataKey="theory" fill="var(--color-theory)" isAnimationActive={false} />
          {experiments > 0 && <Bar dataKey="observed" shape={observedShape} fill="transparent" isAnimationActive={false} />}
        </BarChart>
      </ChartContainer>
      <ul aria-hidden="true" className="flex justify-center gap-4 text-sm">
        <li className="flex items-center gap-1">
          <span className="size-3 rounded-sm bg-[var(--chart-2)]" />
          {config.theory.label}
        </li>
        <li className="flex items-center gap-1">
          <span className="size-3 rounded-sm border-2 border-dashed border-foreground" />
          {config.observed.label}
        </li>
      </ul>
    </div>
  )
}
