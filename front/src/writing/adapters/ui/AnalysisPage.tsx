import { Link } from '@tanstack/react-router'
import { Card, Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import { errorMessage } from '../../../query/error-message'
import { analyse, type PracticeAnalysis } from '../../domain/analysis'
import { useSentences } from '../query/use-sentences'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { messages } from './messages'
import { PageTitle } from '../../../layout/PageTitle'

const format = (value: number | null) => (value === null ? messages.noValue : String(Math.round(value * 10) / 10))

/**
 * Analysis. Task: the learner wants to know how well they translate and what to practice next.
 * Regions: header with the one primary action, four figures, then the grammar table (focal point).
 */
export function AnalysisPage() {
  const sentences = useSentences()

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <PageTitle path="/analysis">{messages.analysisTitle}</PageTitle>
          <p className="text-muted-foreground">{messages.analysisSubtitle}</p>
        </div>
        <Button asChild className="shrink-0">
          <Link to="/write/practice">{messages.analysisPractice}</Link>
        </Button>
      </header>
      {renderBody()}
    </section>
  )

  function renderBody() {
    if (sentences.isPending)
      return (
        <div role="status" aria-label={messages.analysisLoading} className="flex flex-col gap-6">
          <Skeleton className="h-24" />
          <Skeleton className="h-48" />
        </div>
      )
    if (sentences.isError)
      return (
        <div className="flex flex-col items-start gap-4">
          <Message text={errorMessage(sentences.error)} />
          <Button type="button" variant="outline" onClick={() => sentences.refetch()}>
            {messages.tryAgain}
          </Button>
        </div>
      )
    const analysis = analyse(sentences.data)
    if (analysis.overall === null)
      return (
        <div className="flex flex-col gap-2 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <h2 className="text-xl leading-snug font-bold text-foreground">{messages.analysisEmptyTitle}</h2>
          <p className="max-w-2xl text-foreground">{messages.analysisEmptyBody}</p>
        </div>
      )
    return <Results analysis={analysis} />
  }
}

function Results({ analysis: { total, passed, overall, byGrammar } }: { analysis: PracticeAnalysis }) {
  const figures = [
    [messages.statMedian, format(overall!.median)],
    [messages.statStd, format(overall!.std)],
    [messages.statSentences, String(total)],
    [messages.statPassed, String(passed)],
  ]
  return (
    <>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {figures.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-2 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Card id="by-grammar" title={messages.byGrammarTitle}>
        <Table aria-labelledby="by-grammar-heading">
          <TableHeader>
            <TableRow>
              <TableHead>{messages.colGrammar}</TableHead>
              <TableHead className="text-right">{messages.colMedian}</TableHead>
              <TableHead className="text-right">{messages.colStd}</TableHead>
              <TableHead className="text-right">{messages.colScored}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {byGrammar.map((row) => (
              <TableRow key={row.grammar}>
                <th scope="row" className="p-2 text-left font-medium whitespace-normal">
                  {row.grammar}
                </th>
                <TableCell className="text-right tabular-nums">{format(row.median)}</TableCell>
                <TableCell className="text-right tabular-nums">{format(row.std)}</TableCell>
                <TableCell className="text-right tabular-nums">{row.scored}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  )
}
