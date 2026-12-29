import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useUseCases } from '../../../use-cases-context'
import { Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import type { ModelAnalysis } from '../../domain/model-analysis'
import { useAnalyseFile } from '../query/use-analyse-file'
import { format } from './format'
import { messages } from './messages'
import { StatsTable } from './StatsTable'
import { StatsChart } from './StatsChart'

/**
 * Analysis models. Task: the learner sends a results file to see how well the model translates.
 * Regions: header, the file form with the one primary action, then the figures and tables.
 */
export function ModelAnalysisPage() {
  const [file, setFile] = useState<File | null>(null)
  const analyse = useAnalyseFile()
  const { modelAnalysis } = useUseCases()
  const [saved, setSaved] = useState(() => modelAnalysis.saved.load())
  const input = useRef<HTMLInputElement>(null)

  const clear = () => {
    modelAnalysis.saved.clear()
    setSaved(undefined)
    analyse.reset()
  }

  const clean = () => {
    clear()
    setFile(null)
    if (input.current) {
      input.current.value = ''
      input.current.focus()
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (file) analyse.mutate(file, { onSuccess: setSaved })
  }

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{messages.title}</h1>
        <p className="text-muted-foreground">{messages.subtitle}</p>
      </header>
      <Card className="shadow-none">
        <CardContent>
          <form onSubmit={submit} className="flex flex-col gap-2">
            <Label htmlFor="results-file">{messages.fileLabel}</Label>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Input
                id="results-file"
                ref={input}
                disabled={analyse.isPending}
                type="file"
                accept=".csv,text/csv"
                className="h-11 max-w-md py-2"
                onChange={(event) => {
                  const chosen = event.target.files?.[0] ?? null
                  setFile(chosen)
                  if (chosen) clear()
                }}
              />
              <Button type="submit" className="h-11" disabled={!file || analyse.isPending}>
                {messages.submit}
              </Button>
              {saved && (
                <Button type="button" variant="outline" className="h-11" onClick={clean}>
                  {messages.clean}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
      {analyse.isPending && (
        <div role="status" aria-label={messages.loading} className="flex flex-col gap-6">
          <Skeleton className="h-24" />
          <Skeleton className="h-48" />
        </div>
      )}
      {analyse.isError && <Message text={analyse.error.message} />}
      {saved && (
        <>
          <p role="status" className="text-sm text-muted-foreground">
            {messages.resultsFor(saved.fileName)}
          </p>
          <Results analysis={saved.analysis} />
        </>
      )}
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
      <div className="grid grid-cols-4 gap-4 md:grid-cols-8 md:gap-6 lg:grid-cols-12">
        {figures.map(([label, value]) => (
          <Card key={label} className="col-span-4 shadow-none md:col-span-8 lg:col-span-4">
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>
      <StatsChart id="word-chart" title={messages.wordChartTitle} rows={byWord} />
      {/* Half of the 12 columns each on wide screens; narrower than that, the three table columns do not fit. */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:[&>*:only-child]:col-span-2">
        <StatsTable id="by-level" title={messages.byLevel} column={messages.colLevel} rows={byLevel} withCount />
        <StatsChart id="level-chart" title={messages.levelChartTitle} rows={byLevel} />
      </div>
      <StatsTable id="by-type" title={messages.byType} column={messages.colType} rows={byType} />
      <StatsTable id="by-word" title={messages.byWord} column={messages.colWord} rows={byWord} searchable />
    </>
  )
}
