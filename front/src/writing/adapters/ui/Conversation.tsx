import type { Conversation as ConversationData } from '../../domain/writing'
import { AttemptMessage } from './AttemptMessage'
import { SentenceMessage } from './SentenceMessage'
import { TypingBubble } from './TypingBubble'
import { messages } from './messages'
import { useStickToBottom } from './use-stick-to-bottom'

/** The focal region: the grammar, then every sentence and attempt as chat messages. New items are announced politely. */
export function Conversation({
  conversation,
  pinnedSentenceId,
  pending = false,
}: {
  conversation: ConversationData
  /** The sentence shown in the sticky region: its own item is left out so it is read once (FR-215). */
  pinnedSentenceId?: number
  /** The AI is working: a typing bubble ends the thread. */
  pending?: boolean
}) {
  const items = conversation.sentences.flatMap((sentence) => [
    ...(sentence.id === pinnedSentenceId ? [] : [<SentenceMessage key={`s${sentence.id}`} text={sentence.text} />]),
    ...sentence.attempts.map((attempt) => <AttemptMessage key={`a${attempt.id}`} attempt={attempt} />),
  ])
  const end = useStickToBottom(`${items.length}:${conversation.sentences.length}:${pending}`)
  return (
    <div className="flex flex-col gap-4">
      <p className="self-start rounded-lg bg-muted px-3 py-1 text-sm font-semibold break-words text-foreground">
        {messages.grammarChip(conversation.grammar)}
      </p>
      {conversation.sentences.length === 0 ? (
        <p className="text-muted-foreground">{messages.noSentenceYet}</p>
      ) : (
        items.length > 0 && (
          <ol aria-label={messages.conversationLabel} aria-live="polite" aria-relevant="additions" className="flex flex-col gap-6">
            {items}
          </ol>
        )
      )}
      {pending && <TypingBubble />}
      <div ref={end} aria-hidden="true" className="scroll-mt-48 scroll-mb-48" />
    </div>
  )
}
