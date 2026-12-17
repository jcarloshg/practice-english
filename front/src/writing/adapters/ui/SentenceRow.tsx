import { modelLabel, type SentenceSummary } from '../../domain/writing'
import { isPlainClick } from './is-plain-click'
import { messages } from './messages'
import { StatusBadge } from './StatusBadge'

const date = (iso: string) => new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })

/** One practiced sentence. The whole row is one real link to its saved chat (CP-056, DS-012). */
export function SentenceRow({ sentence, onOpen }: { sentence: SentenceSummary; onOpen: (sessionId: number) => void }) {
  return (
    <li>
      <a
        href={`/write/practice?session=${sentence.sessionId}`}
        onClick={(event) => {
          if (!isPlainClick(event)) return
          event.preventDefault()
          onOpen(sentence.sessionId)
        }}
        className="flex min-h-12 flex-col gap-2 rounded-2xl border border-border bg-surface p-6 hover:bg-bg active:bg-tint-info"
      >
        <span className="flex flex-wrap items-start justify-between gap-2">
          <span className="min-w-0 text-lg leading-snug font-semibold break-words text-heading">{sentence.text}</span>
          <StatusBadge status={sentence.status} />
        </span>
        <span className="text-sm text-muted">
          {sentence.grammar} · {date(sentence.createdAt)}
        </span>
        <span className="text-sm text-muted">
          {sentence.bestScore === null ? messages.noScore : messages.bestScore(sentence.bestScore)} · {messages.attempts(sentence.attemptsCount)} ·{' '}
          {modelLabel(sentence.model)}
        </span>
      </a>
    </li>
  )
}
