import { useState } from 'react'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import { Card, Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { errorMessage } from '../../../query/error-message'
import type { PartKey } from '../../domain/parts-of-speech'
import { filterSentences, modelsOf, noFilters, type SentenceFilters } from '../../domain/writing'
import { useSelectedModel } from '../query/use-selected-model'
import { useSentences } from '../query/use-sentences'
import { Button } from '@/components/ui/button'
import { isPlainClick } from './is-plain-click'
import { messages } from './messages'
import { ModelSelect } from './ModelSelect'
import { SentenceFilters as SentenceFiltersForm } from './SentenceFilters'
import { SentenceList } from './SentenceList'
import { PartsOfSpeechCards } from './PartsOfSpeechCards'
import { WriteHomeEmpty } from './WriteHomeEmpty'
import { PageTitle } from '../../../layout/PageTitle'

/**
 * The Write home. Task: the learner wants to see which sentences they practiced and what is still pending, then
 * start a new practice or reopen one. Regions: header with the one primary action, the model
 * field, the parts of speech, then the list (focal point).
 */
export function WriteHomePage({
  onNewPractice,
  onOpenSession,
  onOpenPart,
}: {
  onNewPractice: () => void
  onOpenSession: (sessionId: number) => void
  onOpenPart: (key: PartKey) => void
}) {
  const sentences = useSentences()
  const model = useSelectedModel()
  const [filters, setFilters] = useState<SentenceFilters>(noFilters)

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <PageTitle path="/write">{messages.title}</PageTitle>
          <p className="text-muted-foreground">{messages.homeSubtitle}</p>
        </div>
        <Button asChild className="shrink-0">
          <a
            href="/write/practice"
            onClick={(event) => {
              if (!isPlainClick(event)) return
              event.preventDefault()
              onNewPractice()
            }}
          >
            {messages.newPractice}
          </a>
        </Button>
      </header>
      <ModelSelect
        models={model.catalog.data?.models}
        value={model.selected}
        onChange={model.select}
        error={model.catalog.isError ? errorMessage(model.catalog.error) : undefined}
        onRetry={() => model.catalog.refetch()}
      />
      <PartsOfSpeechCards onOpen={onOpenPart} />
      {renderBody()}
    </section>
  )

  function renderBody() {
    if (sentences.isPending)
      return (
        <div role="status" aria-label={messages.loadingList} className="flex flex-col gap-2">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      )
    if (sentences.isError)
      return (
        <div className="flex flex-col items-start gap-4">
          <Message text={errorMessage(sentences.error)} />
          <Button type="button" onClick={() => sentences.refetch()}>
            {messages.tryAgain}
          </Button>
        </div>
      )
    if (sentences.data.length === 0) return <WriteHomeEmpty />
    const visible = filterSentences(sentences.data, filters)
    return (
      <Card id="sentences" title={messages.listTitle}>
        <SentenceFiltersForm filters={filters} models={modelsOf(sentences.data)} shown={visible.length} total={sentences.data.length} onChange={setFilters} />
        {visible.length === 0 ? (
          <div className="flex flex-col gap-2 rounded-xl border p-6">
            <h3 className="text-lg font-semibold text-foreground">{messages.noMatchTitle}</h3>
            <p className="text-foreground">{messages.noMatchBody}</p>
          </div>
        ) : (
          <SentenceList sentences={visible} onOpen={onOpenSession} />
        )}
      </Card>
    )
  }
}
