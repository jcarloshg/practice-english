import { ScatterChart } from 'chartslibraryui/scatter-chart'
import 'chartslibraryui/styles.css'
import type { CSSProperties } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { Stats } from '../../domain/model-analysis'
import { messages } from './messages'

/** Each group as a point: further right is closer to the expected sentence, lower is more consistent. */
export function StatsChart({ id, title, rows }: { id: string; title: string; rows: Stats[] }) {
  // A group with a single sentence has no deviation, so it has no place on the chart. It stays in the table.
  const points = rows.filter((row) => row.std !== null)
  if (points.length === 0) return null

  return (
    <section aria-labelledby={`${id}-heading`}>
      <Card className="h-full shadow-none">
        <CardHeader>
          <CardTitle>
            <h2 id={`${id}-heading`} className="text-xl">
              {title}
            </h2>
          </CardTitle>
          <CardDescription>{messages.chartHint}</CardDescription>
        </CardHeader>
        <CardContent>
          <ScatterChart
            data={points}
            x="median"
            y="std"
            name="name"
            xLabel={messages.colMedian}
            yLabel={messages.colStd}
            format={{ kind: 'number', decimals: 2 }}
            xFormat={{ kind: 'number', decimals: 2 }}
            labelPoints={points.map((point) => point.name)}
            height={360}
            // Its buttons are under the minimum target size, and the table below has the same figures.
            toolbar={false}
            style={{ '--clui-surface': 'var(--card)' } as CSSProperties}
          />
        </CardContent>
      </Card>
    </section>
  )
}
