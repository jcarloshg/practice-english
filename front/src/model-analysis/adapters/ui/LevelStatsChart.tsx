import { CartesianGrid, ErrorBar, Scatter, ScatterChart, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart'
import type { LevelScore, Stats } from '../../domain/model-analysis'
import { format } from './format'
import { messages } from './messages'

const config = { median: { label: messages.colMedian, color: 'var(--chart-2)' } } satisfies ChartConfig

type Point = Stats & { y: number; spread?: [number, number] }
type Item = { name: string; median?: undefined; similarity: number; y: number }

/** Spreads the sentence dots of one row apart, the same way on every render. */
const jitter = (index: number) => (((index * 2654435761) >>> 0) % 1000) / 2500 - 0.2

function PointTooltip({ active, payload }: { active?: boolean; payload?: ReadonlyArray<{ payload?: Point | Item }> }) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  if (point.median === undefined) {
    return (
      <div className="rounded-lg border bg-popover px-3 py-2 text-popover-foreground tabular-nums">
        <p className="font-medium">{point.name}</p>
        <p>
          {messages.similarity}: {format(point.similarity)}
        </p>
      </div>
    )
  }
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

/** One row per level: every sentence, a dot at the median and a line of one standard deviation to each side. */
export function LevelStatsChart({ levels, scores }: { levels: Stats[]; scores: LevelScore[] }) {
  // Scores go from 0 to 100, so the line stops there. A single sentence has no deviation, so only its dot shows.
  const points: Point[] = levels.map((level, row) => ({
    ...level,
    y: row,
    spread: level.std === null ? undefined : [Math.min(level.std, level.median), Math.min(level.std, 100 - level.median)],
  }))
  const items: Item[] = scores.flatMap((score, index) => {
    const row = levels.findIndex((level) => level.name === score.level)
    return row < 0 ? [] : [{ name: score.level, similarity: score.similarity, y: row + jitter(index) }]
  })
  const lowest = Math.floor(Math.min(90, ...points.map((point) => point.median - (point.spread?.[0] ?? 0)), ...items.map((item) => item.similarity)) / 10) * 10
  // An analysis saved before the count existed has none.
  const rowLabel = (row: number) => (levels[row]?.count === undefined ? (levels[row]?.name ?? '') : messages.levelItems(levels[row].name, levels[row].count))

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
          <div role="img" aria-label={points.map((level) => messages.levelSummary(rowLabel(level.y), format(level.median), format(level.std))).join('; ')}>
            <ChartContainer config={config} className="aspect-auto h-64 w-full">
              <ScatterChart accessibilityLayer={false} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid horizontal={false} />
                <XAxis
                  type="number"
                  dataKey={(point: Point | Item) => point.median ?? point.similarity}
                  domain={[lowest, 100]}
                  ticks={Array.from({ length: (100 - lowest) / 10 + 1 }, (_, index) => lowest + index * 10)}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  reversed
                  width={96}
                  domain={[-0.5, levels.length - 0.5]}
                  ticks={levels.map((_, row) => row)}
                  tickFormatter={rowLabel}
                  tickLine={false}
                  axisLine={false}
                />
                <ChartTooltip cursor={false} content={<PointTooltip />} />
                <Scatter data={items} fill="var(--color-median)" fillOpacity={0.4} isAnimationActive={false} />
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
