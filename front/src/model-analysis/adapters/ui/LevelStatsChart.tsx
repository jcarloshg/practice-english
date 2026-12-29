import { CartesianGrid, ErrorBar, Scatter, ScatterChart, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart'
import type { Stats } from '../../domain/model-analysis'
import { format } from './format'
import { messages } from './messages'

const config = { median: { label: messages.colMedian, color: 'var(--chart-2)' } } satisfies ChartConfig

type Point = Stats & { spread?: [number, number] }

function PointTooltip({ active, payload }: { active?: boolean; payload?: ReadonlyArray<{ payload?: Point }> }) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-popover-foreground tabular-nums">
      <p className="font-medium">{point.name}</p>
      <p>
        {messages.colMedian}: {format(point.median)}
      </p>
      <p>
        {messages.colStd}: {format(point.std)}
      </p>
    </div>
  )
}

/** One row per level: a dot at the median and a line of one standard deviation to each side. */
export function LevelStatsChart({ levels }: { levels: Stats[] }) {
  // Scores go from 0 to 100, so the line stops there. A single sentence has no deviation, so only its dot shows.
  const points: Point[] = levels.map((level) => ({
    ...level,
    spread: level.std === null ? undefined : [Math.min(level.std, level.median), Math.min(level.std, 100 - level.median)],
  }))
  const lowest = Math.floor(Math.min(90, ...points.map((point) => point.median - (point.spread?.[0] ?? 0))) / 10) * 10

  return (
    <section aria-labelledby="level-chart-heading">
      <Card className="h-full shadow-none">
        <CardHeader>
          <CardTitle>
            <h2 id="level-chart-heading" className="text-xl">
              {messages.levelChartTitle}
            </h2>
          </CardTitle>
          <CardDescription>{messages.levelChartHint}</CardDescription>
        </CardHeader>
        <CardContent>
          <div role="img" aria-label={points.map((level) => messages.levelSummary(level.name, format(level.median), format(level.std))).join('; ')}>
            <ChartContainer config={config} className="aspect-auto h-64 w-full">
              <ScatterChart accessibilityLayer={false} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid horizontal={false} />
                <XAxis
                  type="number"
                  dataKey="median"
                  domain={[lowest, 100]}
                  ticks={Array.from({ length: (100 - lowest) / 10 + 1 }, (_, index) => lowest + index * 10)}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis type="category" reversed dataKey="name" allowDuplicatedCategory={false} tickLine={false} axisLine={false} />
                <ChartTooltip cursor={false} content={<PointTooltip />} />
                <Scatter data={points} fill="var(--color-median)" isAnimationActive={false}>
                  <ErrorBar dataKey="spread" direction="x" width={12} strokeWidth={2} stroke="var(--color-median)" isAnimationActive={false} />
                </Scatter>
              </ScatterChart>
            </ChartContainer>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
