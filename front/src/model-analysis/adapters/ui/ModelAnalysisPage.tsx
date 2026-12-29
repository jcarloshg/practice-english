import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import type { ModelAnalysis, Stats } from '../../domain/model-analysis'
import { useAnalyseFile } from '../query/use-analyse-file'
import { messages } from './messages'

const format = (value: number | null) => (value === null ? messages.noValue : value.toFixed(2))

/**
 * Analysis models. Task: the learner sends a results file to see how well the model translates.
 * Regions: header, the file form with the one primary action, then the figures and tables.
 */
export function ModelAnalysisPage() {
  const [file, setFile] = useState<File | null>(null)
  const analyse = useAnalyseFile()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (file) analyse.mutate(file)
  }

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{messages.title}</h1>
        <p className="text-muted-foreground">{messages.subtitle}</p>
      </header>
      <form onSubmit={submit} className="flex flex-col gap-2">
        <Label htmlFor="results-file">{messages.fileLabel}</Label>
        <div className="flex flex-col gap-4 sm:flex-row">
          <Input
            id="results-file"
            type="file"
            accept=".csv,text/csv"
            aria-describedby="results-file-hint"
            className="h-11 max-w-md py-2"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null)
              analyse.reset()
            }}
          />
          <Button type="submit" className="h-11" disabled={!file || analyse.isPending}>
            {messages.submit}
          </Button>
        </div>
        <p id="results-file-hint" className="text-sm text-muted-foreground">
          {messages.fileHint}
        </p>
      </form>
      {analyse.isPending && (
        <div role="status" aria-label={messages.loading} className="flex flex-col gap-6">
          <Skeleton className="h-24" />
          <Skeleton className="h-48" />
        </div>
      )}
      {analyse.isError && <Message text={analyse.error.message} />}
      {analyse.isSuccess && <Results analysis={analyse.data} />}
    </section>
  )
}

function Results({ analysis: { total, overall, byLevel, byType, byWord } }: { analysis: ModelAnalysis }) {
  const figures = [
    [messages.median, format(overall.median)],
    [messages.std, format(overall.std)],
    [messages.total, String(total)],
  ]
  return (
    <>
      {/* Same columns and gutters as GridOverlay. Three equal cards do not fit 8 columns, so they stack until desktop. */}
      <dl className="grid grid-cols-4 gap-4 md:grid-cols-8 md:gap-6 lg:grid-cols-12">
        {figures.map(([label, value]) => (
          <div key={label} className="col-span-4 flex flex-col gap-2 rounded-xl border bg-card p-6 text-card-foreground md:col-span-8 lg:col-span-4">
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

function StatsTable({ id, title, column, rows }: { id: string; title: string; column: string; rows: Stats[] }) {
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
