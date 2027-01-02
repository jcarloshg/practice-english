import { Bar, BarChart, CartesianGrid, Label, LabelList, Rectangle, XAxis, YAxis, type BarShapeProps } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { axisTicks } from './axisTicks'
import { short } from './format'

const config = { theory: { label: 'Probability', color: 'var(--chart-2)' } } satisfies ChartConfig

export interface Point {
  k: number
  theory: number
}

// Above this many columns, only the current one shows its value: more would overlap.
const ALL_VALUES = 25

// The current column is solid and outlined, the others are faded, so color is not the only cue.
const shape =
  (current: number) =>
  ({ x, y, width, height, index }: BarShapeProps) => (
    <Rectangle x={x} y={y} width={width} height={height} fill="var(--color-theory)" fillOpacity={index === current ? 1 : 0.4} stroke={index === current ? 'var(--foreground)' : undefined} strokeWidth={2} />
  )

/** Probability of each number of successes, with the current one marked. */
export function BinomialChart({ points, current, summary }: { points: Point[]; current: number; summary: string }) {
  return (
    <div role="img" aria-label={summary}>
      <ChartContainer config={config} className="aspect-auto h-128 w-full text-sm [&_.recharts-cartesian-axis-tick-value]:fill-foreground">
        <BarChart accessibilityLayer={false} data={points} margin={{ top: 48, right: 8, bottom: 8, left: 8 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="k" ticks={axisTicks(points.length - 1)} interval={0} height={44} tickLine={false} axisLine={false}>
            <Label value="Number of successes (k)" position="insideBottom" className="fill-foreground" />
          </XAxis>
          {/* The scale ends near the highest probability, not at 1, so the columns use the height. */}
          <YAxis width={64} tickLine={false} axisLine={false} tickFormatter={(value: number) => short(value)}>
            <Label value="Probability" angle={-90} position="insideLeft" style={{ textAnchor: 'middle' }} className="fill-foreground" />
          </YAxis>
          <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, items) => `k = ${items[0]?.payload.k}`} />} />
          <Bar dataKey="theory" shape={shape(current)} isAnimationActive={false}>
            <LabelList
              dataKey="theory"
              content={({ x, y, width, value, index }) => {
                if (points.length > ALL_VALUES && index !== current) return null
                // A column this small would only read as zero.
                if (Number(value) < 0.0005) return null
                const [cx, cy] = [Number(x) + Number(width) / 2, Number(y) - 4]
                // Written upwards, so that neighbouring values do not collide.
                return (
                  <text x={cx} y={cy} transform={`rotate(-90 ${cx} ${cy})`} dominantBaseline="central" className="fill-foreground text-xs tabular-nums">
                    {Number(value).toFixed(3)}
                  </text>
                )
              }}
            />
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  )
}
