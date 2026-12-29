import 'chartslibraryui/styles.css'
import { StripPlot } from 'chartslibraryui/strip-plot'
import type { CSSProperties } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { LevelScore } from '../../domain/model-analysis'
import { messages } from './messages'

/** Every sentence as a dot, one row per level, with a line at the level's median. */
export function LevelStripPlot({ scores }: { scores: LevelScore[] }) {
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
          {scores.length === 0 ? (
            <p className="text-sm text-muted-foreground">{messages.levelChartEmpty}</p>
          ) : (
            <StripPlot
              data={scores}
              group="level"
              value="similarity"
              format={{ kind: 'number', decimals: 2 }}
              height={240}
              // Its buttons are under the minimum target size, and the By level table summarises the same scores.
              toolbar={false}
              style={{ '--clui-surface': 'var(--card)' } as CSSProperties}
            />
          )}
        </CardContent>
      </Card>
    </section>
  )
}
