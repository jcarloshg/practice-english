import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import { analyseModel, type GroupStats, type ModelAnalysis } from '../../domain/model-analysis'
import { useScores } from '../query/use-scores'
import { messages } from './messages'

const format = (value: number | null) => (value === null ? messages.noValue : value.toFixed(2))

/**
 * Analysis models. Task: the learner wants to know how well the model translates and where it fails.
 * Regions: header, three figures (focal point), then the tables by level, type and word. Read only.
 */
export function ModelAnalysisPage() {
  const scores = useScores()

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{messages.title}</h1>
        <p className="text-muted-foreground">{messages.subtitle}</p>
      </header>
      {renderBody()}
    </section>
  )

  function renderBody() {
    if (scores.isPending)
      return (
        <div role="status" aria-label={messages.loading} className="flex flex-col gap-6">
          <Skeleton className="h-24" />
          <Skeleton className="h-48" />
        </div>
      )
    if (scores.isError)
      return (
        <div className="flex flex-col items-start gap-4">
          <Message text={messages.error} />
          <Button type="button" onClick={() => scores.refetch()}>
            {messages.tryAgain}
          </Button>
        </div>
      )
    const analysis = analyseModel(scores.data)
    if (analysis === null)
      return (
        <div className="flex flex-col gap-2 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <h2 className="text-xl leading-snug font-bold text-foreground">{messages.emptyTitle}</h2>
          <p className="max-w-2xl text-foreground">{messages.emptyBody}</p>
        </div>
      )
    return <Results analysis={analysis} />
  }
}

function Results({ analysis: { total, overall, byLevel, byType, byWord } }: { analysis: ModelAnalysis }) {
  const figures = [
    [messages.median, format(overall.median)],
    [messages.std, format(overall.std)],
    [messages.total, String(total)],
  ]
  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-3">
        {figures.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-2 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <StatsTable id="by-level" title={messages.byLevel} column={messages.colLevel} rows={byLevel} />
      <StatsTable id="by-type" title={messages.byType} column={messages.colType} rows={byType} />
      <StatsTable id="by-word" title={messages.byWord} column={messages.colWord} rows={byWord} />
    </>
  )
}

function StatsTable({ id, title, column, rows }: { id: string; title: string; column: string; rows: GroupStats[] }) {
  return (
    <Card id={id} title={title}>
      <Table aria-labelledby={`${id}-heading`}>
        <TableHeader>
          <TableRow>
            <TableHead>{column}</TableHead>
            <TableHead className="text-right">{messages.colMedian}</TableHead>
            <TableHead className="text-right">{messages.colStd}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.name}>
              <th scope="row" className="p-2 text-left font-medium">
                {row.name}
              </th>
              <TableCell className="text-right tabular-nums">{format(row.median)}</TableCell>
              <TableCell className="text-right tabular-nums">{format(row.std)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
