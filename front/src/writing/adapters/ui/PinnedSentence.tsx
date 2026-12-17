import { messages } from './messages'

/** The sentence being practiced, kept in view under the header while the conversation scrolls (FR-214). */
export function PinnedSentence({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-border bg-surface p-4">
      <p className="text-sm font-semibold text-muted">{messages.spanishSentence}</p>
      <p lang="es" className="text-lg leading-snug font-semibold break-words text-heading">
        {text}
      </p>
    </div>
  )
}
