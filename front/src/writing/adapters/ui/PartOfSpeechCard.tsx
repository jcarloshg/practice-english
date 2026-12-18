import { useId } from 'react'
import { type PartOfSpeech } from '../../domain/parts-of-speech'
import { isPlainClick } from './is-plain-click'
import { messages } from './messages'

const MAX_EXAMPLES = 3

/** One part of speech as a card that is one real link to the practice with that part (CP-053, DS-012). */
export function PartOfSpeechCard({ part, onOpen }: { part: PartOfSpeech; onOpen: (key: PartOfSpeech['key']) => void }) {
  const id = useId()
  return (
    <a
      href={`/write/practice?parts=${part.key}`}
      aria-labelledby={`${id}-name`}
      aria-describedby={`${id}-analogy ${id}-examples`}
      onClick={(event) => {
        if (!isPlainClick(event)) return
        event.preventDefault()
        onOpen(part.key)
      }}
      className="flex h-full min-h-11 flex-col gap-2 rounded-xl border bg-card p-6 text-card-foreground hover:bg-accent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span id={`${id}-name`} className="text-lg leading-snug font-semibold break-words text-foreground">
        {part.name}
      </span>
      <span id={`${id}-analogy`} className="text-foreground">
        {part.analogy}
      </span>
      <span id={`${id}-examples`} className="text-sm break-words text-muted-foreground">
        {messages.partExamples(part.examples.slice(0, MAX_EXAMPLES).join(', '))}
      </span>
    </a>
  )
}
