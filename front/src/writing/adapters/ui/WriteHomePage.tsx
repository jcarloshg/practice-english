import { Message } from '../../../audio-practice/adapters/ui/Message'
import { Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { errorMessage } from '../../../query/error-message'
import { useSentences } from '../query/use-sentences'
import { primaryButton } from './Composer'
import { isPlainClick } from './is-plain-click'
import { messages } from './messages'
import { SentenceList } from './SentenceList'
import { WriteHomeEmpty } from './WriteHomeEmpty'

/**
 * The Write home. Task: the learner wants to see which sentences they practiced and what is still pending, then
 * start a new practice or reopen one. Regions: header with the one primary action, then the list (focal point).
 */
export function WriteHomePage({ onNewPractice, onOpenSession }: { onNewPractice: () => void; onOpenSession: (sessionId: number) => void }) {
  const sentences = useSentences()

  return (
    <section className="flex max-w-2xl flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-[28px] leading-tight font-bold text-heading">{messages.title}</h1>
          <p className="text-muted">{messages.homeSubtitle}</p>
        </div>
        <a
          href="/write/practice"
          onClick={(event) => {
            if (!isPlainClick(event)) return
            event.preventDefault()
            onNewPractice()
          }}
          className={`${primaryButton} inline-flex shrink-0 items-center justify-center`}
        >
          {messages.newPractice}
        </a>
      </header>
      {renderBody()}
    </section>
  )

  function renderBody() {
    if (sentences.isPending)
      return (
        <div role="status" aria-label={messages.loadingList} className="flex flex-col gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      )
    if (sentences.isError)
      return (
        <div className="flex flex-col items-start gap-4">
          <Message text={errorMessage(sentences.error)} />
          <button type="button" onClick={() => sentences.refetch()} className={primaryButton}>
            {messages.tryAgain}
          </button>
        </div>
      )
    if (sentences.data.length === 0) return <WriteHomeEmpty />
    return <SentenceList sentences={sentences.data} onOpen={onOpenSession} />
  }
}
