import type { Conversation as ConversationData } from '../../domain/writing'
import { AttemptMessage } from './AttemptMessage'
import { SentenceMessage } from './SentenceMessage'
import { messages } from './messages'

/** The focal region: the grammar, every sentence and every attempt in order. New items are announced politely. */
export function Conversation({
  conversation,
  pinnedSentenceId,
}: {
  conversation: ConversationData
  /** The sentence shown in the sticky region: its own item is left out so it is read once (FR-215). */
  pinnedSentenceId?: number
}) {
  const items = conversation.sentences.flatMap((sentence) => [
    ...(sentence.id === pinnedSentenceId ? [] : [<SentenceMessage key={`s${sentence.id}`} text={sentence.text} />]),
    ...sentence.attempts.map((attempt) => <AttemptMessage key={`a${attempt.id}`} attempt={attempt} />),
  ])
  return (
    <div className="flex flex-col gap-4">
      <p className="self-start rounded-lg bg-tint-info px-3 py-1 text-sm font-semibold break-words text-text">
        {messages.grammarChip(conversation.grammar)}
      </p>
      {conversation.sentences.length === 0 ? (
        <p className="text-muted">{messages.noSentenceYet}</p>
      ) : (
        items.length > 0 && (
          <ol aria-label={messages.conversationLabel} aria-live="polite" aria-relevant="additions" className="flex flex-col gap-6">
            {items}
          </ol>
        )
      )}
    </div>
  )
}
