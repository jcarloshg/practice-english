import { Bar, BarChart, CartesianGrid, Label, LabelList, Rectangle, XAxis, YAxis, type BarShapeProps } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { short } from './format'

const config = { theory: { label: 'Theoretical', color: 'var(--chart-2)' }, observed: { label: 'Observed', color: 'var(--foreground)' } } satisfies ChartConfig

export interface Point {
  k: number
  theory: number
  observed?: number
}

// Room for one column with its value and its number. A wider chart scrolls.
const COLUMN_WIDTH = 24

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
    <ChartContainer config={config} style={{ minWidth: points.length * COLUMN_WIDTH + 80 }} className="aspect-auto h-72 w-full text-sm [&_.recharts-cartesian-axis-tick-value]:fill-foreground">
      <BarChart accessibilityLayer={false} data={points} margin={{ top: 48, right: 8, bottom: 8, left: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="k" interval={0} angle={-90} textAnchor="end" dx={-5} height={64} tickLine={false} axisLine={false}>
          {/* At the left, so it is in view before any scrolling. */}
          <Label value="Number of successes (k)" position="insideBottomLeft" className="fill-foreground" />
        </XAxis>
        <YAxis domain={[0, top]} width={64} tickLine={false} axisLine={false} tickFormatter={(value: number) => short(value)}>
          <Label value={axis} angle={-90} position="insideLeft" style={{ textAnchor: 'middle' }} className="fill-foreground" />
        </YAxis>
        <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, items) => `k = ${items[0]?.payload.k}`} />} />
        <Bar dataKey={dataKey} fill={shape ? 'transparent' : `var(--color-${dataKey})`} shape={shape} isAnimationActive={false}>
          {columnValues(dataKey)}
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
    // Both charts share one scroll box, so the same k stays aligned between them.
    <div role="region" aria-label="Charts by number of successes" tabIndex={0} className="flex flex-col gap-6 overflow-x-auto rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
      <div className="flex flex-col gap-2">
        <h3 className="sticky left-0 w-fit font-bold">Theoretical</h3>
        <div role="img" aria-label={summary}>
          <Columns points={points} dataKey="theory" axis="Probability" top={top} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="sticky left-0 w-fit font-bold">Observed</h3>
        {experiments === 0 ? (
          <p className="sticky left-0 flex h-72 items-center justify-center rounded-md border text-muted-foreground">No experiments yet. Run some to see this chart.</p>
        ) : (
          <div role="img" aria-label={observedSummary}>
            <Columns points={points} dataKey="observed" axis="Share of experiments" top={top} shape={observedShape} />
          </div>
        )}
      </div>
    </div>
  )
}
