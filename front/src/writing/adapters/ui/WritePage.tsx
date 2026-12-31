import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import { errorKind, errorMessage } from '../../../query/error-message'
import { grammarOfParts, type PartKey } from '../../domain/parts-of-speech'
import { currentSentence, type Conversation as ConversationData } from '../../domain/writing'
import { useConversation } from '../query/use-conversation'
import { useNewSentence } from '../query/use-new-sentence'
import { useSelectedModel } from '../query/use-selected-model'
import { useStartPractice } from '../query/use-start-practice'
import { useSubmitAttempt } from '../query/use-submit-attempt'
import { Composer } from './Composer'
import { TypingBubble } from './TypingBubble'
import { Conversation } from './Conversation'
import { PartsPicker } from './PartsPicker'
import { PinnedSentence } from './PinnedSentence'
import { isPlainClick } from './is-plain-click'
import { messages } from './messages'
import { ModelSelect } from './ModelSelect'
import { WriteEmptyState } from './WriteEmptyState'
import { WriteSkeleton } from './WriteSkeleton'
import { PageTitle } from '../../../layout/PageTitle'

/** A validation error belongs next to its field; anything else is a message above the buttons. */
const fieldErrorOf = (error: unknown) => (errorKind(error) === 'validation' ? errorMessage(error) : undefined)
const failureOf = (error: unknown) => (error && errorKind(error) !== 'validation' ? errorMessage(error) : undefined)
const savedSessionOf = (error: unknown) =>
  typeof error === 'object' && error !== null && 'sessionId' in error && typeof error.sessionId === 'number' ? error.sessionId : undefined

/** The message box stays at the bottom of the viewport while the thread scrolls (FR-306). */
function Docked({ children }: { children: ReactNode }) {
  return <div className="sticky bottom-0 z-10 -mx-1 border-t border-border bg-background px-1 py-4">{children}</div>
}

/**
 * The Write chat. Task: the learner wants to practice one grammar topic by translating a sentence and see how
 * close they are to 90 points. Regions: header, conversation (focal point), composer (the one primary action).
 */
export function WritePage({
  sessionId,
  onOpenSession,
  onClearSession,
  onBack,
  parts,
  onChangeParts,
}: {
  sessionId?: number
  onOpenSession: (id: number) => void
  onClearSession: () => void
  /** Returns to the Write home (the list of sentences). */
  onBack: () => void
  /** Parts of speech from the address: with no session they open the picker instead of the grammar form. */
  parts?: PartKey[]
  onChangeParts?: (parts: PartKey[]) => void
}) {
  const conversation = useConversation(sessionId)
  const model = useSelectedModel()
  const start = useStartPractice(model.selected)
  const newSentence = useNewSentence(model.selected)
  const submit = useSubmitAttempt(model.selected)
  const [grammar, setGrammar] = useState('')
  const [answer, setAnswer] = useState('')
  const [changing, setChanging] = useState(false)
  const [selection, setSelection] = useState<PartKey[]>(parts ?? [])
  // Unchecking the last row empties the address param, but the picker must stay open.
  const [emptied, setEmptied] = useState(false)
  const picking = sessionId === undefined && ((parts?.length ?? 0) > 0 || emptied)

  // The newest sentence stays pinned under the header while the learner reads and answers (ADR-002).
  const pinned = conversation.data && !changing ? currentSentence(conversation.data) : undefined
  const working = start.isPending || newSentence.isPending || submit.isPending

  function open(opened: ConversationData) {
    setChanging(false)
    setGrammar('')
    setEmptied(false)
    start.reset()
    onOpenSession(opened.id)
  }

  function startOrRetry() {
    // The API saved the grammar before the model failed: ask for the sentence again, do not save the grammar twice.
    const saved = savedSessionOf(start.error)
    if (saved !== undefined) newSentence.mutate(saved, { onSuccess: open })
    else start.mutate(picking ? grammarOfParts(selection) : grammar, { onSuccess: open })
  }

  function changeSelection(next: PartKey[]) {
    setSelection(next)
    setEmptied(next.length === 0)
    if (next.length > 0) onChangeParts?.(next)
  }

  return (
    <section className="flex max-w-2xl flex-col gap-6">
      <header className="sticky top-0 z-10 flex max-h-[40vh] flex-col gap-2 overflow-y-auto border-b border-border bg-background py-4">
        <a
          href="/write"
          onClick={(event) => {
            if (!isPlainClick(event)) return
            event.preventDefault()
            onBack()
          }}
          className="inline-flex items-center self-start font-semibold text-foreground underline"
        >
          {messages.backToSentences}
        </a>
        <PageTitle path="/write">{messages.title}</PageTitle>
        {pinned && <PinnedSentence text={pinned.text} />}
      </header>
      <p className="text-muted-foreground">{messages.subtitle}</p>
      <ModelSelect
        models={model.catalog.data?.models}
        value={model.selected}
        onChange={model.select}
        error={model.catalog.isError ? errorMessage(model.catalog.error) : undefined}
        onRetry={() => model.catalog.refetch()}
        disabled={working}
      />
      {renderBody()}
    </section>
  )

  function renderBody() {
    if (picking) {
      const failure = failureOf(start.error)
      return (
        <>
          {working && <TypingBubble />}
          {failure && <Message text={failure} />}
          <PartsPicker selected={selection} onChange={changeSelection} onContinue={startOrRetry} pending={working} retry={Boolean(failure)} />
        </>
      )
    }
    if (conversation.isPending) return <WriteSkeleton />

    if (conversation.isError) {
      if (errorKind(conversation.error) === 'not-found' && sessionId !== undefined)
        return (
          <div className="flex flex-col items-start gap-4 rounded-xl border bg-card text-card-foreground shadow-sm p-6">
            <h2 className="text-xl leading-snug font-bold text-foreground">{messages.notFoundTitle}</h2>
            <p className="text-foreground">{messages.notFoundBody}</p>
            <Button type="button" onClick={onClearSession}>
              {messages.startNew}
            </Button>
          </div>
        )
      return (
        <div className="flex flex-col items-start gap-4">
          <Message text={errorMessage(conversation.error)} />
          <Button type="button" onClick={() => conversation.refetch()}>
            {messages.tryAgain}
          </Button>
        </div>
      )
    }

    const data = conversation.data
    if (data === null || changing) {
      const failure = failureOf(start.error) ?? failureOf(newSentence.error)
      return (
        <>
          {data === null && <WriteEmptyState />}
          {working && <TypingBubble />}
          {failure && <Message text={failure} />}
          <Docked>
          <Composer
            label={messages.grammarLabel}
            hint={messages.grammarHint}
            value={grammar}
            onChange={setGrammar}
            fieldError={fieldErrorOf(start.error)}
            primaryLabel={failure ? messages.tryAgain : messages.start}
            pending={working}
            pendingLabel={messages.working}
            onSubmit={startOrRetry}
            secondary={
              data !== null && (
                <Button variant="outline" type="button" onClick={() => setChanging(false)}>
                  {messages.backToPractice}
                </Button>
              )
            }
          />
          </Docked>
        </>
      )
    }

    const sentence = currentSentence(data)
    const changeGrammar = (
      <Button variant="outline" type="button" onClick={() => setChanging(true)} disabled={working}>
        {messages.changeGrammar}
      </Button>
    )
    const failure = failureOf(newSentence.error) ?? failureOf(submit.error)

    if (!sentence || sentence.passed) {
      const best = sentence?.attempts.at(-1)
      return (
        <>
          <Conversation conversation={data} pinnedSentenceId={pinned?.id} pending={working} />
          {sentence?.passed && best && (
            <p role="status" className="flex items-start gap-2 rounded-xl border border-border bg-muted px-4 py-3 text-foreground">
              <Check size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>{messages.passedMessage(best.score)}</span>
            </p>
          )}
          {failure && <Message text={failure} />}
          <Docked>
          <Composer
            value=""
            onChange={() => {}}
            primaryLabel={failure ? messages.tryAgain : sentence ? messages.another : messages.getSentence}
            pending={working}
            pendingLabel={messages.working}
            onSubmit={() => newSentence.mutate(data.id)}
            secondary={changeGrammar}
          />
          </Docked>
        </>
      )
    }

    return (
      <>
        <Conversation conversation={data} pinnedSentenceId={pinned?.id} pending={working} />
        {failure && <Message text={failure} />}
        <Docked>
        <Composer
          label={messages.answerLabel}
          hint={messages.answerHint}
          multiline
          value={answer}
          onChange={setAnswer}
          fieldError={fieldErrorOf(submit.error)}
          primaryLabel={failure ? messages.tryAgain : messages.check}
          pending={working}
          pendingLabel={messages.working}
          onSubmit={() => submit.mutate({ sentenceId: sentence.id, answer }, { onSuccess: () => setAnswer('') })}
          secondary={changeGrammar}
          focusKey={sentence.attempts.length}
        />
        </Docked>
      </>
    )
  }
}
