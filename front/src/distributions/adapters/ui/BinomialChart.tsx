import { Bar, BarChart, CartesianGrid, Label, LabelList, Rectangle, XAxis, YAxis, type BarShapeProps } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { short } from './format'

const config = { theory: { label: 'Theoretical', color: 'var(--chart-2)' }, observed: { label: 'Observed', color: 'var(--foreground)' } } satisfies ChartConfig

export interface Point {
  k: number
  theory: number
  observed?: number
}

// Above this many columns the values would overlap. The tooltip still shows them.
const MAX_LABELLED = 40

/** The value above each column, written upwards so that neighbouring values do not collide. */
const columnValues = (key: keyof typeof config) => (
  <LabelList
    dataKey={key}
    content={({ x, y, width, value }) => {
      // A column this small would only read as zero.
      if (Number(value) < 0.0005) return null
      const [cx, cy] = [Number(x) + Number(width) / 2, Number(y) - 4]
      return (
        <text x={cx} y={cy} transform={`rotate(-90 ${cx} ${cy})`} dominantBaseline="central" className="fill-foreground text-xs tabular-nums">
          {Number(value).toFixed(3)}
        </text>
      )
    }}
  />
)

/** One chart. Both use the same columns and the same scale, so their heights compare. */
function Columns({ points, dataKey, axis, top, shape }: { points: Point[]; dataKey: keyof typeof config; axis: string; top: number; shape?: (props: BarShapeProps) => React.JSX.Element }) {
  return (
    <ChartContainer config={config} className="aspect-auto h-72 w-full text-sm [&_.recharts-cartesian-axis-tick-value]:fill-foreground">
      <BarChart accessibilityLayer={false} data={points} margin={{ top: 48, right: 8, bottom: 8, left: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="k" height={44} tickLine={false} axisLine={false}>
          <Label value="Number of successes (k)" position="insideBottom" className="fill-foreground" />
        </XAxis>
        <YAxis domain={[0, top]} width={64} tickLine={false} axisLine={false} tickFormatter={(value: number) => short(value)}>
          <Label value={axis} angle={-90} position="insideLeft" style={{ textAnchor: 'middle' }} className="fill-foreground" />
        </YAxis>
        <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, items) => `k = ${items[0]?.payload.k}`} />} />
        <Bar dataKey={dataKey} fill={shape ? 'transparent' : `var(--color-${dataKey})`} shape={shape} isAnimationActive={false}>
          {points.length <= MAX_LABELLED && columnValues(dataKey)}
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}

/** Probability of each number of successes: one chart from the formula, one from the experiments. */
export function BinomialChart({ points, latest, experiments, summary, observedSummary }: { points: Point[]; latest?: number; experiments: number; summary: string; observedSummary: string }) {
  // The tallest column of either chart, rounded up to a hundredth.
  const top = Math.min(1, Math.ceil(Math.max(0.01, ...points.map(({ theory, observed = 0 }) => Math.max(theory, observed))) * 100) / 100)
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
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h3 className="font-bold">Theoretical</h3>
        <div role="img" aria-label={summary}>
          <Columns points={points} dataKey="theory" axis="Probability" top={top} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-bold">Observed</h3>
        {experiments === 0 ? (
          <p className="flex h-72 items-center justify-center rounded-md border text-muted-foreground">No experiments yet. Run some to see this chart.</p>
        ) : (
          <div role="img" aria-label={observedSummary}>
            <Columns points={points} dataKey="observed" axis="Share of experiments" top={top} shape={observedShape} />
          </div>
        )}
      </div>
    </div>
  )
}
